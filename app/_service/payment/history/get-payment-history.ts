import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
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
 * 取引履歴の詳細情報を取得する
 */
export async function getPaymentHistory({
  merchantId,
  paymentId,
}: {
  merchantId?: string;
  paymentId: string;
}) {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（加盟店管理者とその上位権限のみ）
  if (merchantId) {
    // 加盟店IDが指定されていれば、加盟店レベルでの権限チェック
    checkUserAccess("merchant", {
      role: "ADMIN",
      user,
      merchantId,
    });
  } else {
    // 加盟店IDが指定されていなければ、プロバイダーレベルでの権限チェック
    checkUserAccess("provider", {
      role: "MEMBER",
      user,
    });
  }

  // 取引履歴の情報を取得
  const [payment] = await db
    .select({
      id: payments.id,
      paymentOrderId: payments.paymentOrderId, // 決済注文ID
      tranAt: payments.tranAt,
      merchantId: payments.merchantId,
      merchantCustomId: merchants.customId,
      merchantName: merchants.name,
      merchantStoreId: payments.merchantStoreId,
      merchantStoreName: merchantStores.name,
      type: payments.type,
      price: payments.price,
      userAccountId: payments.userAccountId,
      merchantCoupon: {
        name: merchantCoupons.name,
      },
      merchantCouponUsages: {
        discountAmount: merchantCouponUsages.discountAmount,
      },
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
    .leftJoin(
      merchantCoupons,
      eq(merchantCouponUsages.merchantCouponId, merchantCoupons.id),
    )
    .where(
      merchantId
        ? and(eq(payments.merchantId, merchantId), eq(payments.id, paymentId))
        : eq(payments.id, paymentId),
    );

  if (!payment) {
    throw new Error("Payment not found");
  }

  return payment;
}

// 取引履歴の詳細情報を取得する
export type GetPaymentHistoryReturnType = Awaited<
  ReturnType<typeof getPaymentHistory>
>;
