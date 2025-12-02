import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { db, merchantStores, merchants, payments, pointRewards } from "@/db";
import {
  ActiveStatusEnum,
  PaymentStatusEnum,
  PaymentTypeEnum,
} from "@/db/enum";
import { and, eq } from "drizzle-orm";

type ListStoresByPaymentOrderIdProps = {
  paymentOrderId: string; // ポイント交換商品交換時のpaymentOrderId
};

/**
 * [概要]
 * 決済IDから加盟店に紐づく店舗の一覧を取得する
 */
export async function listStoresByPaymentOrderId({
  paymentOrderId,
}: ListStoresByPaymentOrderIdProps) {
  // ユーザーチェック・取得
  const user = await checkCurrentUser();
  if (!user.userAccount) {
    throw new Error("ユーザーが存在しません");
  }

  // 決済IDから加盟店に紐づく店舗一覧を取得するクエリ
  return db
    .select({
      id: merchantStores.id,
      name: merchantStores.name,
      genre: merchantStores.genre,
    })
    .from(merchantStores)
    .innerJoin(payments, eq(payments.paymentOrderId, paymentOrderId))
    .innerJoin(pointRewards, eq(payments.pointRewardId, pointRewards.id))
    .innerJoin(merchants, eq(pointRewards.merchantId, merchants.id))
    .where(
      and(
        // paymentの条件
        eq(payments.userAccountId, user.userAccount.id),
        eq(payments.status, PaymentStatusEnum.SUCCESS),
        eq(payments.type, PaymentTypeEnum.POINT_REWARD),

        // merchantの条件
        eq(merchants.status, ActiveStatusEnum.ACTIVE),

        // merchantStoreの条件
        eq(merchantStores.merchantId, pointRewards.merchantId),
        eq(merchantStores.status, ActiveStatusEnum.ACTIVE),
        eq(merchantStores.published, true),
      ),
    );
}

// 戻り値の型
export type ListStoresByPaymentOrderIdReturnType = Awaited<
  ReturnType<typeof listStoresByPaymentOrderId>
>;
