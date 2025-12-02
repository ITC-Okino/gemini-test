import { checkStoreUserAccess } from "@/app/(store)/store/(auth)/_services/get-store-user-access";
import { NotFoundError } from "@/core/lib/exceptions";
import {
  db,
  merchantCouponUsages,
  merchantCoupons,
  merchantStores,
  merchants,
  paymentTransactions,
  payments,
} from "@/db";
import { and, eq } from "drizzle-orm";

/**
 * [概要]
 * 指定された決済IDの決済情報を取得する
 *
 * [詳細]
 * - 指定された自治体のユーザーの決済情報を取得する
 */
export async function getPayment(props: {
  storeId: string;
  paymentOrderId: string;
}) {
  const { storeId, paymentOrderId } = props;

  const user = await checkStoreUserAccess(storeId);

  const [paymentList, merchantCouponUsageList] = await db.batch([
    // 決済情報を取得
    db
      .select({
        id: payments.id,
        type: payments.type,
        status: payments.status,
        price: payments.price,
        tranAt: payments.tranAt,
        paymentOrderId: payments.paymentOrderId,
        merchantStore: {
          id: merchantStores.id,
          name: merchantStores.name,
        },
        merchant: {
          name: merchants.name,
        },
      })
      .from(payments)
      .innerJoin(
        merchantStores,
        eq(payments.merchantStoreId, merchantStores.id),
      )
      .innerJoin(merchants, eq(merchantStores.merchantId, merchants.id))
      .where(
        and(
          eq(payments.paymentOrderId, paymentOrderId),
          eq(merchantStores.id, user.store.id),
        ),
      )
      .limit(1),

    // 加盟店クーポン利用履歴を取得
    db
      .select({
        merchantCoupon: {
          name: merchantCoupons.name,
        },
        merchantCouponUsage: {
          discountAmount: merchantCouponUsages.discountAmount,
        },
      })
      .from(payments)
      .innerJoin(
        merchantStores,
        eq(payments.merchantStoreId, merchantStores.id),
      )
      .innerJoin(
        paymentTransactions,
        eq(payments.id, paymentTransactions.paymentId),
      )
      .innerJoin(
        merchantCouponUsages,
        eq(paymentTransactions.merchantCouponUsageId, merchantCouponUsages.id),
      )
      .innerJoin(
        merchantCoupons,
        eq(merchantCouponUsages.merchantCouponId, merchantCoupons.id),
      )
      .where(
        and(
          eq(payments.paymentOrderId, paymentOrderId),
          eq(merchantStores.id, user.store.id),
          // paymentに紐づくpaymentTransactionsは、paymentTransactions.typeがINTERNALの場合ユニークのためpaymentに紐づくpaymentTransactions1件のみ取得される
          eq(paymentTransactions.type, "INTERNAL"),
        ),
      )
      .limit(1),
  ]);

  const payment = paymentList[0];
  if (!payment) {
    throw new NotFoundError("決済情報が見つかりません");
  }

  const merchantCouponUsage = merchantCouponUsageList[0];

  return {
    ...payment,
    merchantCoupon: merchantCouponUsage
      ? {
          name: merchantCouponUsage.merchantCoupon.name,
        }
      : null,
    merchantCouponUsage: merchantCouponUsage
      ? {
          discountAmount:
            merchantCouponUsage.merchantCouponUsage.discountAmount,
        }
      : null,
  };
}

export type GetPaymentReturnType = Awaited<ReturnType<typeof getPayment>>;
