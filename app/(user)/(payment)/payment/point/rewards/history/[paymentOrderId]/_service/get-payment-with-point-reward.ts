import { checkUserWithAccount } from "@/app/(user)/_service/provider/check-user-with-account.ts";
import {
  db,
  merchantStores,
  merchants,
  payments,
  pointRewardDonation,
  pointRewardOPGift,
  pointRewardShipments,
  pointRewardUsage,
  pointRewards,
  providerDivisions,
} from "@/db";
import { PaymentStatusEnum, PaymentTypeEnum } from "@/db/enum";
import { and, eq } from "drizzle-orm";

/**
 * [概要]
 * ポイント交換履歴の決済情報を返す
 */
export async function getPaymentWithPointReward(paymentOrderId: string) {
  // ユーザーチェック・取得
  const user = await checkUserWithAccount();

  // 決済情報を取得
  const payment = await db
    .select({
      id: payments.id,
      price: payments.price,
      tranAt: payments.tranAt,
      paymentOrderId: payments.paymentOrderId,
      reward: {
        id: pointRewards.id,
        name: pointRewards.name,
        description: pointRewards.description,
        notice: pointRewards.notice,
        image: pointRewards.image,
        category: pointRewards.category,
        validUntil: pointRewards.validUntil,
        createdByMerchantId: pointRewards.createdByMerchantId,
        merchantStoreId: pointRewards.merchantStoreId,
      },
      merchant: {
        name: merchants.name,
      },
      store: {
        name: merchantStores.name,
      },
      providerDivision: {
        name: providerDivisions.name,
      },
      rewardShipment: {
        id: pointRewardShipments.id,
        shipped: pointRewardShipments.shipped,
        count: pointRewardShipments.count,
        name: pointRewardShipments.name,
        zip: pointRewardShipments.zip,
        prefecture: pointRewardShipments.prefecture,
        city: pointRewardShipments.city,
        address1: pointRewardShipments.address1,
      },
      rewardUsage: {
        id: pointRewardUsage.id,
        used: pointRewardUsage.used,
        usedAt: pointRewardUsage.usedAt,
        merchantStoreName: pointRewardUsage.merchantStoreName,
      },
      rewardDonation: {
        id: pointRewardDonation.id,
        count: pointRewardDonation.count,
      },
      rewardOPGift: {
        id: pointRewardOPGift.id,
        giftCode: pointRewardOPGift.giftCode,
        expiresAt: pointRewardOPGift.expiresAt,
        expirationLabel: pointRewardOPGift.expirationLabel,
      },
    })
    .from(payments)
    .innerJoin(pointRewards, eq(payments.pointRewardId, pointRewards.id))
    .leftJoin(
      providerDivisions,
      eq(pointRewards.providerDivisionId, providerDivisions.id),
    )
    .leftJoin(merchants, eq(pointRewards.merchantId, merchants.id))
    .leftJoin(
      merchantStores,
      eq(pointRewards.merchantStoreId, merchantStores.id),
    )
    .leftJoin(
      pointRewardShipments,
      eq(payments.pointRewardShipmentId, pointRewardShipments.id),
    )
    .leftJoin(
      pointRewardUsage,
      eq(payments.pointRewardUsageId, pointRewardUsage.id),
    )
    .leftJoin(
      pointRewardDonation,
      eq(payments.pointRewardDonationId, pointRewardDonation.id),
    )
    .leftJoin(
      pointRewardOPGift,
      eq(payments.pointRewardOPGiftId, pointRewardOPGift.id),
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
      ),
    )
    .limit(1)
    .get();

  if (!payment) {
    throw new Error("決済情報が存在しません。");
  }

  return {
    ...payment,
    // isNotNull で絞り込んでいるので必ず存在する
    paymentOrderId: payment.paymentOrderId as string,
  };
}

// 戻り値の型
export type GetPaymentWithPointRewardType = Awaited<
  ReturnType<typeof getPaymentWithPointReward>
>;
