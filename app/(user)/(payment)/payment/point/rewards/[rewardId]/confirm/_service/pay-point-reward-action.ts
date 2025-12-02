"use server";

import { getUserAccountCardWithBalance } from "@/app/(user)/_service/account/get-user-account-card-with-balance";
import { checkUserWithAccount } from "@/app/(user)/_service/provider/check-user-with-account.ts";
import { checkAlreadyReachedLimit } from "@/app/(user)/_utils/pointReward/check-already-reached-limit";
import { checkExceedsLimit } from "@/app/(user)/_utils/pointReward/check-exceeds-limit";
import { opGiftConfig } from "@/app/_config/op-gift/config";
import { calculateExpirationDate } from "@/app/_config/op-gift/config.server";
import { siteConfig } from "@/app/_config/site-config";
import { isOdakyuOneConnected } from "@/app/_service/oidc/odakyu-one/is-odakyu-one-connected";
import { afterCreatePointRewardPaymentSettlement } from "@/app/_service/payment/settlement/after-create-point-reward-payment-settlement";
import type { PaymentExecutionPointRewardInput } from "@/core/lib/coupon-system/payment/executor";
import { createPaymentOrder } from "@/core/lib/coupon-system/payment/order";
import { useCard } from "@/core/lib/coupon-system/services/card/use";
import { paymentConnection } from "@/core/lib/coupon-system/services/utils/connection";
import { DateTime } from "@/core/lib/date";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { sendMail } from "@/core/lib/mail/send-mail";
import { isOdakyuOneOPGiftEnabled } from "@/core/lib/utils/process";
import {
  db,
  payments,
  pointRewardDonation,
  pointRewardOPGift,
  pointRewardOPGiftCardStocks,
  pointRewardShipments,
  pointRewardUsage,
  pointRewards,
  providerMembers,
} from "@/db";
import {
  ActiveStatusEnum,
  PaymentStatusEnum,
  ProviderMemberRoleEnum,
} from "@/db/enum";
import type { PointRewardCategory } from "@/db/schema/point.enum";
import UserPaidOPGiftEmail from "@/emails/user/user-paid-op-gift";
import UserPaidPointRewardEmail from "@/emails/user/user-paid-point-reward";
import UserPaidPointRewardToProviderEmail from "@/emails/user/user-paid-point-reward-to-provider";
import { waitUntil } from "@vercel/functions";
import { and, asc, eq, gte, sql } from "drizzle-orm";
import { parse } from "valibot";
import { canPayPointReward } from "../../_utils/can-pay-point-reward";
import { PayPointRewardModel, type PayPointRewardModelType } from "./model";

const actionName = "payPointRewardAction";

/**
 * ポイントリワードの支払い処理を行うアクションの戻り値の型。
 */
type PayPointRewardActionResult = {
  isSuccess: boolean;
  hasTimeout: boolean;
  paymentOrderId: string;
};

/**
 * ポイントリワードの支払い処理を行うアクション。
 */
export async function payPointRewardAction(props: {
  data: PayPointRewardModelType;
}): Promise<
  | { ok: true; data: PayPointRewardActionResult }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
    // 認証とバリデーション
    const user = await checkUserWithAccount();

    logServerAction({
      actionName,
      params: props,
      user,
    });

    // 入力のバリデーション
    const input = parse(PayPointRewardModel, props.data);

    // 2. リワードとカード残高の取得、ポイント残高チェック
    const [reward, rewardPaymentSummary, { cardNo, pinCode, balance }] =
      await Promise.all([
        // リワードを取得
        db
          .select({
            id: pointRewards.id,
            name: pointRewards.name,
            category: pointRewards.category,
            requiredPoint: pointRewards.requiredPoint,
            limitCount: pointRewards.limitCount,
            merchantId: pointRewards.merchantId,
            merchantStoreId: pointRewards.merchantStoreId,
          })
          .from(pointRewards)
          .where(
            and(
              eq(pointRewards.id, input.rewardId),
              eq(pointRewards.status, ActiveStatusEnum.ACTIVE),
              gte(pointRewards.rewardEndAt, DateTime.now().toJSDate()),
            ),
          )
          .limit(1)
          .get(),

        db
          .select({
            count: sql<number>`
              COALESCE(COUNT(${pointRewardUsage.id}), 0) +
              COALESCE(SUM(${pointRewardDonation.count}), 0) +
              COALESCE(SUM(${pointRewardShipments.count}), 0)
            `, // 交換数の合計
          })
          .from(payments)
          .leftJoin(
            pointRewardUsage,
            eq(pointRewardUsage.id, payments.pointRewardUsageId),
          )
          .leftJoin(
            pointRewardDonation,
            eq(pointRewardDonation.id, payments.pointRewardDonationId),
          )
          .leftJoin(
            pointRewardShipments,
            eq(pointRewardShipments.id, payments.pointRewardShipmentId),
          )
          .where(
            and(
              eq(payments.pointRewardId, input.rewardId),
              eq(payments.status, PaymentStatusEnum.SUCCESS),
            ),
          )
          .get(),

        // ユーザーアカウントのカード残高を取得
        getUserAccountCardWithBalance(),
      ]);

    // ポイント交換商品が存在しない場合
    if (!reward || !reward.id) {
      throw new Error("ポイント交換商品が存在しません。");
    }

    // ポイントのカテゴリーが入力値と一致しない場合
    const rewardCategory = input.rewardCategory;
    if (reward.category !== rewardCategory) {
      throw new Error("ポイント交換商品のカテゴリーが一致しません。");
    }

    // ポイント交換商品の数量を取得
    const count: number =
      rewardCategory === "PRODUCT" || rewardCategory === "DONATION"
        ? input.count
        : 1;

    // OPギフトの場合、countは常に1
    if (rewardCategory === "OP_GIFT") {
      // OPギフト機能が有効でない場合はエラー
      if (!isOdakyuOneOPGiftEnabled) {
        throw new Error("OPギフト機能は現在利用できません。");
      }

      if (count !== 1) {
        throw new Error("OPギフトの数量は1である必要があります。");
      }

      // OPギフトの場合、odakyu one連携チェック
      const isConnected = await isOdakyuOneConnected({ user });
      if (!isConnected) {
        throw new Error("OPギフトの交換には小田急ONE IDとの連携が必要です。");
      }
    }

    // 現在の交換数を取得
    const currentCount = rewardPaymentSummary?.count || 0;

    // ポイント交換商品の交換数が上限数を超えている場合
    if (
      checkAlreadyReachedLimit(currentCount, reward.limitCount) || // 既存の交換数が上限数に達している場合
      checkExceedsLimit(currentCount, count, reward.limitCount) // 交換数の合計が上限数を超えている場合
    ) {
      throw new Error("交換数が上限数を超えています。");
    }

    // ポイント残高が不足している場合
    if (
      !canPayPointReward({
        pointBalance: balance.result.pointBalance,
        requiredPoint: reward.requiredPoint,
        count,
      })
    ) {
      throw new Error("ポイント残高が不足しています。");
    }

    // ポイント交換商品の価格を取得
    const price = reward.requiredPoint * count;

    // 支払い情報を作成
    const paymentDataResult = await db.transaction(async (tx) => {
      // 支払い情報
      const paymentData: PaymentExecutionPointRewardInput & {
        paymentOrderId: string;
      } = {
        paymentOrderId: "",
        pointRewardId: reward.id,
        merchantId: reward.merchantId ?? undefined,
      };

      // OPギフト用のデータ（後で使用）
      let opGiftData:
        | {
            giftCode: string;
            expiresAt: Date;
            expirationLabel: string;
          }
        | undefined;

      // 決済番号の策英
      paymentData.paymentOrderId = (
        await createPaymentOrder({
          transaction: tx,
          userAccountId: user.userAccount.id,
        })
      ).id;

      // カテゴリーに応じたレコードを作成
      switch (rewardCategory) {
        case "PRODUCT": {
          const shipmentInput = input.shipment;
          const shipment = await tx
            .insert(pointRewardShipments)
            .values({
              pointRewardId: reward.id,
              name: shipmentInput.name,
              zip: shipmentInput.address.zip,
              prefecture: shipmentInput.address.prefecture,
              city: shipmentInput.address.city,
              address1: shipmentInput.address.address1,
              shipped: false,
              count,
            })
            .returning({ id: pointRewardShipments.id })
            .get();
          paymentData.pointRewardShipmentId = shipment.id;
          break;
        }

        case "COUPON":
        case "EXPERIENCE": {
          const usage = await tx
            .insert(pointRewardUsage)
            .values({
              pointRewardId: reward.id,
              name: user.userAccount.name,
              used: false,
            })
            .returning({ id: pointRewardUsage.id })
            .get();
          paymentData.pointRewardUsageId = usage.id;
          paymentData.merchantId = reward.merchantId ?? undefined;
          break;
        }

        case "DONATION": {
          const donation = await tx
            .insert(pointRewardDonation)
            .values({
              pointRewardId: reward.id,
              name: user.userAccount.name,
              count,
            })
            .returning({ id: pointRewardDonation.id })
            .get();
          paymentData.pointRewardDonationId = donation.id;
          break;
        }

        case "OP_GIFT": {
          // 未使用のOPギフトコードを1つ取得
          const availableGiftCard = await tx
            .select({
              id: pointRewardOPGiftCardStocks.id,
              giftCode: pointRewardOPGiftCardStocks.giftCode,
            })
            .from(pointRewardOPGiftCardStocks)
            .where(
              and(
                eq(pointRewardOPGiftCardStocks.pointRewardId, reward.id),
                eq(pointRewardOPGiftCardStocks.activated, false),
                eq(pointRewardOPGiftCardStocks.deleted, false),
              ),
            )
            .orderBy(asc(pointRewardOPGiftCardStocks.createdAt))
            .limit(1)
            .get();

          // 利用可能な OPギフトコードがない場合
          if (!availableGiftCard) {
            throw new Error(
              "利用可能なOPギフトコードがありません。在庫が不足しています。",
            );
          }

          // OPギフトコードをactivateする
          // 競合状態を防ぐため、activated=falseの条件を含める
          const updateResult = await tx
            .update(pointRewardOPGiftCardStocks)
            .set({
              activated: true,
              activatedAt: DateTime.now().toJSDate(),
            })
            .where(
              and(
                eq(pointRewardOPGiftCardStocks.id, availableGiftCard.id),
                eq(pointRewardOPGiftCardStocks.activated, false),
                eq(pointRewardOPGiftCardStocks.deleted, false),
              ),
            )
            .returning({ id: pointRewardOPGiftCardStocks.id });

          // 更新された行数が0の場合は、他のトランザクションが既にアクティベートした
          if (updateResult.length === 0) {
            throw new Error(
              "利用可能なOPギフトコードがありません。在庫が不足しています。",
            );
          }

          // 有効期限を計算（現在日時からexpirationDays日後）
          const tranAt = DateTime.now().toJSDate();
          const expiresAt = calculateExpirationDate(
            tranAt,
            opGiftConfig.expirationDays,
          );

          // OPギフト実績レコード作成
          const opGiftRecord = await tx
            .insert(pointRewardOPGift)
            .values({
              pointRewardId: reward.id,
              giftCode: availableGiftCard.giftCode,
              expiresAt,
              expirationLabel: opGiftConfig.expirationLabel,
            })
            .returning({ id: pointRewardOPGift.id })
            .get();

          paymentData.pointRewardOPGiftId = opGiftRecord.id;

          // メール送信用にデータを保存
          opGiftData = {
            giftCode: availableGiftCard.giftCode,
            expiresAt,
            expirationLabel: opGiftConfig.expirationLabel,
          };

          break;
        }
      }

      return { paymentData, opGiftData };
    });

    // カード利用処理
    const paymentResult = await useCard({
      type: "valuecard",
      methodType: null,
      isPointReward: true,
      cardNo,
      pinCode,
      point: price,
      userAccountId: user.userAccount.id,
      merchantId: reward.merchantId || undefined,
      providerTerminalId: paymentConnection.providerTerminalId,
      ...paymentDataResult.paymentData,
    });

    // クーポン・体験の場合、精算データを生成する
    const transactionId = paymentResult.successTransactions[0]?.id;
    const shouldIssueSettlement = !!paymentResult.payment.pointRewardUsageId;
    if (paymentResult.isSuccess && transactionId && shouldIssueSettlement) {
      afterCreatePointRewardPaymentSettlement({
        transactionId,
        type: "ISSUE",
        count: 1,
        merchantId: reward.merchantId,
        merchantStoreId: reward.merchantStoreId,
        paymentAt: paymentResult.payment.tranAt,
      });
    }

    // 決済した利用者に対してポイント交換手続き完了のお知らせ
    if (user.email && reward.category === "PRODUCT") {
      waitUntil(
        sendMail({
          sendTo: [user.email],
          subject: `【${siteConfig.name}】ポイント交換手続き完了のお知らせ`,
          type: "react",
          react: UserPaidPointRewardEmail({
            payerName: user.userAccount.name,
            rewardName: reward.name,
            count,
            price,
            historyUrl: `${process.env.NEXT_PUBLIC_APP_URL}/payment/point/rewards/history/${paymentDataResult.paymentData.paymentOrderId}`,
          }),
        }),
      );
    }

    // OPギフトの場合、交換ページURLを含むメールを送信
    if (
      user.email &&
      reward.category === "OP_GIFT" &&
      paymentDataResult.opGiftData
    ) {
      waitUntil(
        sendMail({
          sendTo: [user.email],
          subject: `【${siteConfig.name}】ポイント交換手続き完了のお知らせ`,
          type: "react",
          react: UserPaidOPGiftEmail({
            payerName: user.userAccount.name,
            rewardName: reward.name,
            price,
            paymentOrderId: paymentDataResult.paymentData.paymentOrderId,
            expiresAt: paymentDataResult.opGiftData.expiresAt,
            expirationLabel: paymentDataResult.opGiftData.expirationLabel,
          }),
        }),
      );
    }

    // 自治体管理者にメール送信
    waitUntil(
      db.query.providerMembers
        .findMany({
          columns: { id: true },
          with: { user: { columns: { email: true } } },
          where: and(
            eq(providerMembers.status, ActiveStatusEnum.ACTIVE),
            eq(providerMembers.role, ProviderMemberRoleEnum.ADMIN),
          ),
        })
        .then((admins) => admins.map((admin) => admin.user.email))
        .then((adminEmails) => adminEmails.filter((email) => email !== null))
        .then((adminEmails) => {
          if (adminEmails.length === 0) return;
          return sendMail({
            sendTo: adminEmails,
            subject: `【${siteConfig.name}】ポイント交換商品の申し込みがありました`,
            type: "react",
            react: UserPaidPointRewardToProviderEmail({
              detailsUrl:
                reward.category === "OP_GIFT"
                  ? `${process.env.NEXT_PUBLIC_APP_URL}/provider/point/op-gift/${reward.id}/applications`
                  : `${process.env.NEXT_PUBLIC_APP_URL}/provider/point/reward/${reward.id}/history/${getCategory(reward.category)}`,
            }),
          });
        }),
    );

    // 返却するデータを作成する
    const data: PayPointRewardActionResult = {
      isSuccess: paymentResult.isSuccess,
      hasTimeout: paymentResult.hasTimeout,
      paymentOrderId: paymentDataResult.paymentData.paymentOrderId,
    };

    // 正常終了
    logServerActionSuccess({
      actionName,
      user,
      data,
    });

    return {
      ok: true,
      data,
    };

    // 想定外のエラーが発生したとき
  } catch (e) {
    if (e instanceof Error) {
      logServerActionError({
        actionName,
        error: e,
      });
      return {
        ok: false,
        cause: {
          title: e.message || errorMessages.UnexpectedError,
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }
    throw e;
  }
}

/**
 * ポイント交換商品のカテゴリーを取得する。
 */
function getCategory(category: PointRewardCategory) {
  switch (category) {
    case "PRODUCT":
      return "product";

    case "DONATION":
      return "donation";

    default:
      return "non-product";
  }
}
