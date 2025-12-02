"use server";

import { checkStoreUserAccess } from "@/app/(store)/store/(auth)/_services/get-store-user-access";
import { sendPaymentProcessStatus } from "@/app/_service/payment/send-payment-process-status";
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
  db,
  payments,
  pointRewardUsage,
  pointRewards,
  userAccounts,
} from "@/db";
import { PaymentStatusEnum, PaymentTypeEnum } from "@/db/enum";
import { PointRewardCategoryEnum } from "@/db/schema/point.enum";
import { waitUntil } from "@vercel/functions";
import { and, eq, isNotNull, isNull, or } from "drizzle-orm";
import { parse } from "valibot";
import {
  type ApplyPaymentRewardCoupon,
  ApplyPaymentRewardCouponModel,
} from "./models";

const actionName = "usePaymentRewardCouponAction";

type ApplyPaymentRewardCouponResult = {
  id: string;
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
    const user = await checkStoreUserAccess(props.storeId, {
      checkPublished: true,
    });

    logServerAction({
      actionName,
      params: props,
      user,
    });

    // バリデーション
    const { paymentId, storeId } = parse(ApplyPaymentRewardCouponModel, props);

    // 決済情報を取得
    const payment = await db
      .select({
        paymentOrderId: payments.paymentOrderId,
        reward: {
          id: pointRewards.id,
          merchantId: pointRewards.merchantId,
          requiredPoint: pointRewards.requiredPoint,
          validUntil: pointRewards.validUntil,
        },
        usage: {
          id: pointRewardUsage.id,
        },
        userAccount: {
          name: userAccounts.name,
        },
      })
      .from(payments)
      .innerJoin(pointRewards, eq(payments.pointRewardId, pointRewards.id))
      .innerJoin(
        pointRewardUsage,
        eq(payments.pointRewardUsageId, pointRewardUsage.id),
      )
      .innerJoin(userAccounts, eq(payments.userAccountId, userAccounts.id))
      .where(
        and(
          // 決済IDと一致する決済情報を取得
          eq(payments.id, paymentId),

          // ユーザーIDと一致する決済情報を取得
          eq(payments.userAccountId, props.userId),

          // 決済情報のステータスが成功している決済情報を取得
          eq(payments.status, PaymentStatusEnum.SUCCESS),

          // ポイント交換の決済情報を取得
          eq(payments.type, PaymentTypeEnum.POINT_REWARD),

          // ポイント商品の種別がクーポンかサービス体験の場合のみ取得
          or(
            eq(pointRewards.category, PointRewardCategoryEnum.COUPON),
            eq(pointRewards.category, PointRewardCategoryEnum.EXPERIENCE),
          ),

          // 未利用であること
          eq(pointRewardUsage.used, false),

          // 利用可能店舗であること
          or(
            and(
              isNotNull(pointRewards.merchantStoreId),
              eq(pointRewards.merchantStoreId, props.storeId),
            ),
            and(
              isNull(pointRewards.merchantStoreId),
              eq(pointRewards.merchantId, user.store.merchantId),
            ),
          ),
        ),
      )
      .limit(1)
      .get();

    // 決済情報が存在しない場合はエラー
    if (!payment) {
      throw new Error("決済情報が存在しません。");
    }

    // ポイント商品の有効期限が現在より前である場合はエラー
    if (isExpiredRewardAt(payment.reward.validUntil)) {
      throw new Error("クーポンの有効期限が切れています。");
    }

    // 決済が開始されたことを通知する
    waitUntil(
      sendPaymentProcessStatus({
        paymentType: "POINT_REWARD_USE",
        paymentStatus: "PROCESSING",
        paymentOrderId: payment.paymentOrderId || "", // ポイント交換商品利用時は交換時のpaymentOrderIdを使用するため空文字でも問題ない
        pointRewardPaymentOrderId: props.paymentOrderId, // ポイント交換商品交換時のpaymentOrderIdを使用する
        paymentUserAccountId: props.userId,
      }),
    );

    // 取引番号を作成する
    const paymentOrder = await createPaymentOrder({
      userAccountId: props.userId,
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
        userAccountId: props.userId,
        merchantId: payment.reward.merchantId || undefined,
        merchantStoreId: storeId, // 利用店舗ID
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
                name: payment.userAccount.name,
                pointRewardId: payment.reward.id,
                merchantStoreName: user.store.name,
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
      merchantStoreId: storeId,
      paymentAt: paymentResult.payment.tranAt,
    });

    // クーポンの利用履歴を取得する
    const data: ApplyPaymentRewardCouponResult = {
      id: payment.usage.id,
    };

    // 決済情報を送信する
    waitUntil(
      sendPaymentProcessStatus({
        paymentType: "POINT_REWARD_USE",
        paymentStatus: paymentResult.isSuccess ? "SUCCESS" : "FAILED",
        paymentHasTimeout: paymentResult.hasTimeout,
        paymentOrderId: payment.paymentOrderId || "", // ポイント交換商品利用時は交換時のpaymentOrderIdを使用するため空文字でも問題ない
        pointRewardPaymentOrderId: props.paymentOrderId,
        paymentUserAccountId: props.userId,
      }),
    );

    logServerActionSuccess({
      actionName,
      user,
      data,
    });

    return { ok: true, data };
  } catch (e) {
    // 決済情報を送信する
    waitUntil(
      sendPaymentProcessStatus({
        paymentType: "POINT_REWARD_USE",
        paymentStatus: "UNEXPECTED_ERROR",
        paymentOrderId: "", // ポイント交換商品利用時は交換時のpaymentOrderIdを使用するため空文字でも問題ない
        pointRewardPaymentOrderId: props.paymentOrderId,
        paymentUserAccountId: props.userId,
        paymentErrorMessage:
          e instanceof Error ? e.message : errorMessages.SERVER_RESPONSE_ERROR,
      }),
    );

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
