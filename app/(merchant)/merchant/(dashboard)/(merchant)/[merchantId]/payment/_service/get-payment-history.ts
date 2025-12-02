import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db, payments, pointRewardUsage, pointRewards } from "@/db";
import { PaymentTypeEnum } from "@/db/enum";
import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";

/**
 * ポイント交換商品利用履歴の詳細情報を取得する
 */
export async function getPointRewardUsageHistory({
  merchantId,
  paymentId,
}: {
  merchantId: string;
  paymentId: string;
}) {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（加盟店管理者とその上位権限のみ）
  checkUserAccess("merchant", {
    role: "ADMIN",
    user,
    merchantId,
  });

  // ポイント交換商品利用履歴の情報を取得
  const [payment] = await db
    .select({
      id: payments.id,
      paymentOrderId: payments.paymentOrderId,
      tranAt: payments.tranAt,
      merchantStoreName: pointRewardUsage.merchantStoreName,
      type: payments.type,
      price: payments.price,
      userAccountId: payments.userAccountId,
      name: pointRewards.name,
      requiredPoint: pointRewards.requiredPoint,
    })
    .from(payments)
    .innerJoin(pointRewards, eq(payments.pointRewardId, pointRewards.id))
    .leftJoin(
      pointRewardUsage,
      eq(payments.pointRewardUsageId, pointRewardUsage.id),
    )
    .where(
      and(
        eq(payments.id, paymentId),
        // ポイント交換商品交換時のもの
        eq(payments.type, PaymentTypeEnum.POINT_REWARD),

        // 加盟店IDが一致するもの
        eq(payments.merchantId, merchantId),
      ),
    );

  if (!payment) {
    return notFound();
  }

  return payment;
}

// ポイント交換商品利用履歴の詳細情報を取得する
export type GetPointRewardUsageHistoryReturnType = Awaited<
  ReturnType<typeof getPointRewardUsageHistory>
>;
