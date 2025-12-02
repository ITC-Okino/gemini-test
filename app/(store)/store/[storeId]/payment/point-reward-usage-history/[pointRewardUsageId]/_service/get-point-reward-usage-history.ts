import { checkStoreUserAccess } from "@/app/(store)/store/(auth)/_services/get-store-user-access";
import { NotFoundError } from "@/core/lib/exceptions";
import { db, payments, pointRewardUsage } from "@/db";
import { PaymentStatusEnum, PaymentTypeEnum } from "@/db/enum";
import { aliasedTable, and, eq } from "drizzle-orm";

/**
 * [概要]
 * 指定されたPaymentOrderIdのポイント交換商品利用履歴を取得する
 */
export async function getPointRewardUsageHistory(props: {
  storeId: string;
  pointRewardUsageId: string;
}) {
  const { storeId, pointRewardUsageId } = props;

  await checkStoreUserAccess(storeId);

  // エイリアスを定義
  const pointRewardUsagePayment = aliasedTable(
    payments,
    "pointRewardUsagePayment",
  );
  const pointRewardPayment = aliasedTable(payments, "pointRewardPayment");

  // ポイント交換商品利用履歴を取得
  const payment = await db
    .select({
      name: pointRewardUsage.name,
      usedAt: pointRewardUsage.usedAt,
      payment: {
        price: pointRewardPayment.price,
        paymentOrderId: pointRewardPayment.paymentOrderId,
      },
    })
    .from(pointRewardUsage)
    .innerJoin(
      pointRewardPayment,
      eq(pointRewardPayment.pointRewardUsageId, pointRewardUsage.id),
    )
    .innerJoin(
      pointRewardUsagePayment,
      eq(pointRewardUsagePayment.pointRewardUsageId, pointRewardUsage.id),
    )
    .where(
      and(
        eq(pointRewardUsage.id, pointRewardUsageId),
        eq(pointRewardUsage.used, true),

        // pointRewardPaymentの条件
        eq(pointRewardPayment.pointRewardUsageId, pointRewardUsage.id),
        eq(pointRewardPayment.type, PaymentTypeEnum.POINT_REWARD),
        eq(pointRewardPayment.status, PaymentStatusEnum.SUCCESS),

        // pointRewardUsagePaymentの条件
        eq(pointRewardUsagePayment.pointRewardUsageId, pointRewardUsage.id),
        eq(pointRewardUsagePayment.type, PaymentTypeEnum.POINT_REWARD_USE),
        eq(pointRewardUsagePayment.merchantStoreId, storeId), // 店舗で利用されたpaymentであること
        eq(pointRewardUsagePayment.status, PaymentStatusEnum.SUCCESS),
      ),
    )
    .limit(1)
    .get();

  if (!payment) {
    throw new NotFoundError("ポイント交換商品利用履歴が見つかりません");
  }

  return payment;
}

export type GetPointRewardUsageHistoryReturnType = Awaited<
  ReturnType<typeof getPointRewardUsageHistory>
>;
