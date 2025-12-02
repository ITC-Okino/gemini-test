"use server";

import { checkUserWithAccount } from "@/app/(user)/_service/provider/check-user-with-account.ts";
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
  merchantCouponUsages,
  merchantCoupons,
  merchantStores,
  merchants,
} from "@/db";
import { and, eq, gte } from "drizzle-orm";
import { parse } from "valibot";
import {
  UpdateCouponUsageModel,
  type UpdateCouponUsageModelType,
} from "./models";

const actionName = "updateCouponUsageAction";

// 戻り値の型
type UpdateCouponUsageReturnDataType = {
  id: string;
};

/**
 * [概要]
 * クーポンを利用する（statusをUSEDに更新する）
 */
export async function updateCouponUsageAction(props: {
  data: UpdateCouponUsageModelType;
}): Promise<
  | { ok: true; data: UpdateCouponUsageReturnDataType }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
    // ユーザーの認証チェック
    const user = await checkUserWithAccount();

    logServerAction({
      actionName,
      params: props,
      user,
    });

    // 更新対象のクーポン利用履歴の存在チェック
    // modelのバリデーション
    const parsed = parse(UpdateCouponUsageModel, props.data);

    const couponUsage = await db
      .select({
        id: merchantCouponUsages.id,
        merchantId: merchantCoupons.merchantId,
        merchantStoreId: merchantCoupons.merchantStoreId,
      })
      .from(merchantCouponUsages)
      .leftJoin(
        merchantCoupons,
        eq(merchantCoupons.id, merchantCouponUsages.merchantCouponId),
      )
      .leftJoin(
        merchantStores,
        eq(merchantStores.id, merchantCoupons.merchantStoreId),
      )
      .leftJoin(merchants, eq(merchants.id, merchantCoupons.merchantId))
      .where(
        and(
          eq(merchantCouponUsages.id, parsed.merchantCouponUsageId),
          eq(merchantCouponUsages.userAccountId, user.userAccount.id), // ログインユーザーの利用履歴
          eq(merchantCouponUsages.status, "UNUSED"), // 未利用
          eq(merchantCoupons.status, "ACTIVE"), // ステータス有効
          gte(merchantCoupons.expiresAt, DateTime.now().toJSDate()), // 有効期限内
          eq(merchantStores.status, ActiveStatusEnum.ACTIVE), // 店舗が有効
          eq(merchantStores.published, true), // 店舗が公開中
          eq(merchants.status, ActiveStatusEnum.ACTIVE), // 店舗の所属する加盟店が有効
        ),
      )
      .limit(1)
      .get();

    if (!couponUsage) {
      return {
        ok: false,
        cause: {
          title: "対象となるクーポン利用履歴が見つかりませんでした",
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }

    // クーポン利用履歴を更新
    let result: { id: string } | undefined;

    // 支払い注文を作成
    const paymentOrder = await createPaymentOrder({
      userAccountId: user.userAccount.id,
    });

    // 決済として実行する
    const paymentResult = await executePayment(
      {
        type: "MERCHANT_COUPON_USE",
        methodType: null,
        price: 0,
        cardNo: null,
        cardToken: null,
        paymentOrderId: paymentOrder.id,
        userAccountId: user.userAccount.id,
        merchantId: couponUsage.merchantId || undefined,
        merchantStoreId: couponUsage.merchantStoreId || undefined,
        providerTerminalId: paymentConnection.providerTerminalId,
      },
      [
        {
          executeType: "INTERNAL",
          execute: async () => {
            [result] = await db
              .update(merchantCouponUsages)
              .set({
                status: "USED",
                usedAt: DateTime.now().toJSDate(),
              })
              .where(eq(merchantCouponUsages.id, parsed.merchantCouponUsageId))
              .returning({ id: merchantCouponUsages.id });

            // paymentTransactions を更新
            return {
              merchantCouponUsageId: result.id,
            };
          },
        },
      ],
    );

    // 決済が失敗した場合はエラーを投げる
    if (!result || !paymentResult.isSuccess) {
      throw new Error("クーポンの利用に失敗しました");
    }

    // 成功ログ
    logServerActionSuccess({
      actionName,
      user,
      data: result,
    });

    return { ok: true, data: result };
  } catch (e) {
    if (e instanceof Error) {
      // エラーログ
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

    // その他のエラー
    throw e;
  }
}
