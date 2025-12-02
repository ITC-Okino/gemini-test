"use server";

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import {
  db,
  merchantCouponUsages,
  merchantStores,
  merchants,
  paymentTransactions,
  payments,
} from "@/db";
import { PaymentStatusEnum, PaymentTypeEnum } from "@/db/schema/payment.enum";
import { and, desc, eq, inArray } from "drizzle-orm";

/**
 * CSV出力用に全加盟店決済履歴データを取得する内部関数
 * フィルター条件なし、ページングなしで全データを返す
 * 成功ステータスのデータのみを対象とする
 */
async function listMerchantPaymentHistoriesForCsv(merchantId: string) {
  // 全データ取得（成功ステータスのデータのみ）
  const data = await db
    .select({
      id: payments.id,
      paymentOrderId: payments.paymentOrderId, // 決済注文ID
      tranAt: payments.tranAt, // 取引日時
      merchantId: merchants.id, // 加盟店ID
      merchantCustomId: merchants.customId, // 加盟店カスタムID
      merchantName: merchants.name, // 加盟店名
      merchantStoreId: payments.merchantStoreId, // 店舗ID
      merchantStoreName: merchantStores.name, // 店舗名
      type: payments.type, // 取引種別
      price: payments.price, // 金額
      discountAmount: merchantCouponUsages.discountAmount, // クーポン割引額
    })
    .from(payments)
    .leftJoin(merchants, eq(payments.merchantId, merchants.id))
    .leftJoin(merchantStores, eq(payments.merchantStoreId, merchantStores.id))
    .leftJoin(
      paymentTransactions,
      eq(payments.id, paymentTransactions.paymentId),
    )
    .leftJoin(
      merchantCouponUsages,
      eq(paymentTransactions.merchantCouponUsageId, merchantCouponUsages.id),
    )
    .where(
      and(
        // 加盟店IDで絞り込み
        eq(payments.merchantId, merchantId),
        // 決済のステータスが成功のもの
        eq(payments.status, PaymentStatusEnum.SUCCESS),
        // 表示対象の取引種別のみ
        inArray(payments.type, [
          PaymentTypeEnum.USE,
          PaymentTypeEnum.RETURN,
          PaymentTypeEnum.USE_CANCEL,
          PaymentTypeEnum.CHARGE,
          PaymentTypeEnum.CHARGE_CANCEL,
          PaymentTypeEnum.MERCHANT_COUPON_USE,
        ]),
      ),
    )
    .groupBy(payments.id)
    .orderBy(desc(payments.tranAt));

  // 提示型クーポン利用の場合は、金額をクーポン割引額に変換する
  const processedPaymentList = data.map((payment) => {
    if (
      payment.type === PaymentTypeEnum.MERCHANT_COUPON_USE &&
      payment.discountAmount
    ) {
      const { discountAmount, ...rest } = payment;
      return {
        ...rest,
        price: discountAmount,
      };
    }
    return payment;
  });

  return processedPaymentList;
}

/**
 * CSV出力用全加盟店決済履歴取得の戻り値型
 */
export type ListMerchantPaymentHistoriesForCsvType = Awaited<
  ReturnType<typeof listMerchantPaymentHistoriesForCsv>
>;

const actionName = "listMerchantPaymentHistoriesForCsvAction";

/**
 * CSV出力用に全加盟店決済履歴データを取得するサーバーアクション
 * フィルター条件なし、ページングなしで全データを返す
 * 成功ステータスのデータのみを対象とする
 */
export async function listMerchantPaymentHistoriesForCsvAction(
  merchantId: string,
): Promise<
  | { ok: true; data: ListMerchantPaymentHistoriesForCsvType }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
    // ログインチェック
    const user = await checkCurrentUser();
    checkUserAccess("merchant", {
      role: "ADMIN",
      user,
      merchantId,
    });

    logServerAction({
      actionName,
      params: { merchantId },
      user,
    });

    // データ取得
    const data = await listMerchantPaymentHistoriesForCsv(merchantId);

    // 正常終了
    logServerActionSuccess({
      actionName,
      user,
      data: { count: data.length },
    });

    return { ok: true, data };
  } catch (e) {
    // 想定外のエラーが発生したとき
    if (e instanceof Error) {
      logServerActionError({
        actionName,
        error: e,
      });
      return {
        ok: false,
        cause: {
          title: "加盟店決済履歴データの取得に失敗しました",
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }
    throw e;
  }
}
