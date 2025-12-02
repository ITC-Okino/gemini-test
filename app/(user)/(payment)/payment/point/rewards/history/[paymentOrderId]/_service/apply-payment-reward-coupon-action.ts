"use server";

import { checkUserWithAccount } from "@/app/(user)/_service/provider/check-user-with-account.ts";
import { afterCreatePointRewardPaymentSettlement } from "@/app/_service/payment/settlement/after-create-point-reward-payment-settlement";
import { isExpiredRewardAt } from "@/app/_utils/point/reward/is-expired-reward-at";
import { executePayment } from "@/core/lib/coupon-system/payment/executor";
import { createPaymentOrder } from "@/core/lib/coupon-system/payment/order";
import { paymentConnection } from "@/core/lib/coupon-system/services/utils/connection";
import { DateTime } from "@/core/lib/date";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import {
  ActiveStatusEnum,
  db,
  merchantStores,
  payments,
  pointRewardUsage,
  pointRewards,
} from "@/db";
import { PaymentStatusEnum, PaymentTypeEnum } from "@/db/enum";
import { PointRewardCategoryEnum } from "@/db/schema/point.enum";
import { and, eq, or } from "drizzle-orm";
import { parse } from "valibot";
import { ApplyPaymentRewardCouponModel } from "./model";
import type { ApplyPaymentRewardCoupon } from "./model";

const actionName = "usePaymentRewardCouponAction";

type ApplyPaymentRewardCouponResult = {
  paymentOrderId: string; // ポイント交換商品交換時のpaymentOrderId
};

/**
 * [概要]
 * ポイント交換履歴のクーポンを利用する
 */
export async function applyPaymentRewardCouponAction(
  props: ApplyPaymentRewardCoupon,
): Promise<
  | { ok: true; data: ApplyPaymentRewardCouponResult }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
    // ユーザーのアクセスチェック
    const user = await checkUserWithAccount();

    logServerAction({
      actionName,
      params: props,
      user,
    });

    // バリデーション
    const { paymentOrderId, storeId } = parse(
      ApplyPaymentRewardCouponModel,
      props,
    );

    const [[payment], [store]] = await db.batch([
      // 決済情報を取得
      db
        .select({
          reward: {
            id: pointRewards.id,
            merchantId: pointRewards.merchantId,
            merchantStoreId: pointRewards.merchantStoreId,
            requiredPoint: pointRewards.requiredPoint,
            validUntil: pointRewards.validUntil,
          },
          usage: {
            id: pointRewardUsage.id,
            used: pointRewardUsage.used,
          },
        })
        .from(payments)
        .innerJoin(pointRewards, eq(payments.pointRewardId, pointRewards.id))
        .innerJoin(
          pointRewardUsage,
          eq(payments.pointRewardUsageId, pointRewardUsage.id),
        )
        .where(
          and(
            // 決済IDと一致する決済情報を取得
            eq(payments.paymentOrderId, paymentOrderId),

            // ユーザーIDと一致する決済情報を取得
            eq(payments.userAccountId, user.userAccount.id),

            // 決済情報のステータスが成功している決済情報を取得
            eq(payments.status, PaymentStatusEnum.SUCCESS),

            // ポイント交換の決済情報を取得
            eq(payments.type, PaymentTypeEnum.POINT_REWARD),

            // ポイント商品の種別がクーポンかサービス体験の場合のみ取得
            or(
              eq(pointRewards.category, PointRewardCategoryEnum.COUPON),
              eq(pointRewards.category, PointRewardCategoryEnum.EXPERIENCE),
            ),
          ),
        )
        .limit(1),

      // 利用店舗を取得
      db
        .select({
          id: merchantStores.id,
          name: merchantStores.name,
          status: merchantStores.status,
          published: merchantStores.published,
          merchantId: merchantStores.merchantId,
        })
        .from(merchantStores)
        .where(and(eq(merchantStores.id, storeId)))
        .limit(1),
    ]);

    // 決済情報が存在しない場合はエラー
    if (!payment) {
      throw new Error("決済情報が存在しません。");
    }

    if (payment.usage.used) {
      throw new Error("利用済みのクーポンです。");
    }

    if (
      !store ||
      store.status !== ActiveStatusEnum.ACTIVE ||
      store.published !== true ||
      payment.reward.merchantId !== store.merchantId
    ) {
      throw new Error("無効な店舗です。");
    }

    // ポイント商品の有効期限が現在より前である場合はエラー
    if (isExpiredRewardAt(payment.reward.validUntil)) {
      throw new Error("クーポンの有効期限が切れています。");
    }

    // 取引番号を作成する
    const paymentOrder = await createPaymentOrder({
      userAccountId: user.userAccount.id,
    });

    // 決済として実行する
    const paymentResult = await executePayment(
      {
        type: "POINT_REWARD_USE",
        methodType: null,
        price: 0,
        cardNo: null,
        cardToken: null,
        paymentOrderId: paymentOrder.id,
        userAccountId: user.userAccount.id,
        merchantId: payment.reward.merchantId || undefined,
        merchantStoreId: store.id || undefined,
        pointRewardId: payment.reward.id,
        pointRewardUsageId: payment.usage.id,
        providerTerminalId: paymentConnection.providerTerminalId,
      },
      [
        {
          executeType: "INTERNAL",
          execute: async () => {
            await db
              .update(pointRewardUsage)
              .set({
                used: true,
                usedAt: DateTime.now().toJSDate(),
                name: user.userAccount.name,
                pointRewardId: payment.reward.id,
                merchantStoreName: store.name,
              })
              .where(eq(pointRewardUsage.id, payment.usage.id));
          },
        },
      ],
    );

    // 決済が成功しなかった場合はエラーをスローする
    const transactionId = paymentResult.successTransactions[0]?.id;
    if (!paymentResult.isSuccess || !transactionId) {
      throw new Error("クーポンの利用に失敗しました。");
    }

    // 精算処理を実行する
    afterCreatePointRewardPaymentSettlement({
      transactionId,
      type: "USE",
      price: payment.reward.requiredPoint,
      merchantId: payment.reward.merchantId,
      merchantStoreId: store.id,
      paymentAt: paymentResult.payment.tranAt,
    });

    // クーポンの利用履歴を取得する
    const data: ApplyPaymentRewardCouponResult = {
      paymentOrderId,
    };

    logServerActionSuccess({
      actionName,
      user,
      data,
    });

    return { ok: true, data };
  } catch (e) {
    if (e instanceof Error) {
      logServerActionError({
        actionName,
        error: e,
      });
      return {
        ok: false,
        cause: {
          title: e.message || "想定外のエラーが発生しました",
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }
    throw e;
  }
}
