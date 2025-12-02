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
import { and, eq, gte, isNull } from "drizzle-orm";
import { parse } from "valibot";
import {
  CreateCouponUsageModel,
  type CreateCouponUsageModelType,
} from "./models";

const actionName = "createCouponUsageAction";

// 戻り値の型
type CreateCouponUsageReturnDataType = {
  id: string;
};

/**
 * [概要]
 * クーポンを獲得する
 */
export async function createCouponUsageAction(props: {
  data: CreateCouponUsageModelType;
}): Promise<
  | { ok: true; data: CreateCouponUsageReturnDataType }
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

    // modelのバリデーション
    const parsed = parse(CreateCouponUsageModel, props.data);

    // クーポンの存在チェック
    const coupon = await db
      .select({
        id: merchantCoupons.id,
        merchantId: merchantCoupons.merchantId,
        merchantStoreId: merchantCoupons.merchantStoreId,
      })
      .from(merchantCoupons)
      .leftJoin(
        merchantStores,
        eq(merchantStores.id, merchantCoupons.merchantStoreId),
      )
      .leftJoin(merchants, eq(merchants.id, merchantStores.merchantId))
      .leftJoin(
        merchantCouponUsages,
        eq(merchantCouponUsages.merchantCouponId, merchantCoupons.id),
      )
      .where(
        and(
          eq(merchantCoupons.id, props.data.merchantCouponId),
          eq(merchantCoupons.status, "ACTIVE"), // ステータス有効
          gte(merchantCoupons.expiresAt, DateTime.now().toJSDate()), // 有効期限内
          isNull(merchantCouponUsages.id), // 獲得済みのクーポンが存在しない
          eq(merchantStores.status, ActiveStatusEnum.ACTIVE), // 店舗が有効
          eq(merchantStores.published, true), // 店舗が公開中
          eq(merchants.status, ActiveStatusEnum.ACTIVE), // 店舗の所属する加盟店が有効
        ),
      )
      .limit(1)
      .get();

    if (!coupon) {
      return {
        ok: false,
        cause: {
          title: "クーポンが見つかりませんでした",
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }

    // クーポン利用履歴を作成
    let result: { id: string } | undefined;

    // 支払い注文を作成
    const paymentOrder = await createPaymentOrder({
      userAccountId: user.userAccount.id,
    });

    // 決済として実行する
    const paymentResult = await executePayment(
      {
        type: "MERCHANT_COUPON_ISSUE",
        methodType: null,
        price: 0,
        cardNo: null,
        cardToken: null,
        paymentOrderId: paymentOrder.id,
        userAccountId: user.userAccount.id,
        merchantId: coupon.merchantId || undefined,
        merchantStoreId: coupon.merchantStoreId || undefined,
        providerTerminalId: paymentConnection.providerTerminalId,
      },
      [
        {
          executeType: "INTERNAL",
          execute: async () => {
            result = await db
              .insert(merchantCouponUsages)
              .values({
                merchantCouponId: parsed.merchantCouponId,
                userAccountId: user.userAccount.id,
                name: user.userAccount.name,
                merchantStoreName: parsed.merchantStoreName,
                discountAmount: parsed.discountAmount,
                acquiredAt: DateTime.now().toJSDate(),
                status: "UNUSED",
              })
              .returning({ id: merchantCouponUsages.id })
              .get();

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
      throw new Error("クーポンの獲得に失敗しました");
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
