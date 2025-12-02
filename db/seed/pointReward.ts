import { opGiftConfig } from "@/app/_config/op-gift/config";
import { DateTime } from "@/core/lib/date";
import {
  ActiveStatusEnum,
  db,
  merchantStores,
  merchants,
  paymentOrders,
  payments,
  pointRewardDonation,
  pointRewardOPGift,
  pointRewardOPGiftCardStocks,
  pointRewardShipments,
  pointRewardUsage,
  pointRewards,
  providerDivisions,
  userAccounts,
} from "@/db";
import { ProcessStatusEnum } from "@/db/schema/common.enum";
import { PaymentTypeEnum } from "@/db/schema/payment.enum";
import {
  PointEventApplicationStatusOptions,
  PointRewardApplicationStatusEnum,
  PointRewardApplicationStatusOptions,
  type PointRewardApplicationStatusType,
  type PointRewardCategory,
  PointRewardCategoryEnum,
  PointRewardCategoryOptions,
} from "@/db/schema/point.enum";
import { addDays, addMonths, subDays } from "date-fns";
import { and, eq, inArray } from "drizzle-orm";

const now = DateTime.now().toJSDate();

type pointRewardListType = {
  id: string;
  category: PointRewardCategory;
  applicationStatus: PointRewardApplicationStatusType | null;
  requiredPoint: number;
};

/**
 * ポイント交換商品を作成
 * @returns ポイント交換商品リスト、加盟店、店舗
 */
async function seedPointReward({
  isCreateMerchant = false,
}: {
  isCreateMerchant?: boolean;
}) {
  // 部門を取得
  const providerDivisionList = !isCreateMerchant
    ? await db.select({ id: providerDivisions.id }).from(providerDivisions)
    : null;

  // 加盟店を取得
  const merchant = await db
    .select({
      id: merchants.id,
      name: merchants.name,
    })
    .from(merchants)
    .where(and(eq(merchants.status, ActiveStatusEnum.ACTIVE)))
    .limit(1)
    .get();
  if (!merchant) {
    throw new Error("Merchant not found");
  }

  // 店舗を取得
  const merchantStore = await db
    .select({
      id: merchantStores.id,
      name: merchantStores.name,
    })
    .from(merchantStores)
    .where(
      and(
        eq(merchantStores.merchantId, merchant.id),
        eq(merchantStores.status, ActiveStatusEnum.ACTIVE),
        eq(merchantStores.published, true),
      ),
    )
    .limit(1)
    .get();
  if (!merchantStore) {
    throw new Error("Merchant store not found");
  }

  // ポイント交換商品名を取得する関数
  function getPointRewardName({
    category,
    index,
  }: {
    category: PointRewardCategory;
    index: number;
  }) {
    switch (category) {
      case PointRewardCategoryEnum.PRODUCT:
        return `地域特産品ギフトセット${index + 1}`;
      case PointRewardCategoryEnum.COUPON:
        return `地域飲食店クーポン${index + 1}`;
      case PointRewardCategoryEnum.EXPERIENCE:
        return `地域観光施設利用券${index + 1}`;
      case PointRewardCategoryEnum.DONATION:
        return `地域福祉団体への寄付${index + 1}`;
      case PointRewardCategoryEnum.OP_GIFT:
        return `小田急ポイント交換${index + 1}`;
    }
  }

  const pointRewardList = await db
    .insert(pointRewards)
    .values(
      PointRewardCategoryOptions.flatMap((category) => {
        // 加盟店作成の場合はcategoryがクーポンまたは体験のみ
        if (
          isCreateMerchant &&
          category !== PointRewardCategoryEnum.COUPON &&
          category !== PointRewardCategoryEnum.EXPERIENCE
        ) {
          return [];
        }

        // 各商品種別でポイント交換商品を作成する数（公開3件、交換期限切れ1件、非公開1件、）
        const pointRewardCount = isCreateMerchant
          ? 4 + PointEventApplicationStatusOptions.length - 1
          : 4;
        // 各categoryごと4件ずつpointRewardを作成
        return Array.from({ length: pointRewardCount }, (_, i) => {
          const name = getPointRewardName({ category, index: i });

          // クーポンまたは体験であるか
          const isCouponOrExperience =
            category === PointRewardCategoryEnum.COUPON ||
            category === PointRewardCategoryEnum.EXPERIENCE;

          // 店舗を選択するか
          const merchantStoreId = isCouponOrExperience
            ? i % 2 === 0
              ? merchantStore.id
              : undefined
            : undefined;

          // 最後の1件を非公開にする
          const isInactive = i === pointRewardCount - 1;

          // 最後から2件目を交換終了日切れにする
          const isRewardEndAtExpired = i === pointRewardCount - 2;
          const rewardEndAt = isRewardEndAtExpired
            ? subDays(now, 30)
            : addDays(now, 30);

          // 画像URL
          const imageUrl =
            category === PointRewardCategoryEnum.OP_GIFT
              ? opGiftConfig.defaultImage
              : `https://picsum.photos/seed/${Math.floor(Math.random() * 1000)}/800/400`;

          // 加盟店・自治体共通の値
          const commonValues = {
            name: `${isInactive ? "【非公開】" : ""}${
              isRewardEndAtExpired ? "【交換終了日切れ】" : ""
            }${name} ${isCreateMerchant ? ` - ${merchant.name}` : ""}`,
            category,
            merchantId: isCouponOrExperience ? merchant.id : undefined,
            merchantStoreId,
            requiredPoint: (i + 1) * 100,
            limitCount: i === 0 ? 1 : i === 1 ? 10 : undefined, // 最初の1件を上限達成、2件目を10件で上限未達、3件目以降は上限なし
            rewardEndAt,
            validUntil: i % 2 ? addDays(now, 60) : undefined,
            description: `${name}の説明文です。`,
            notice: `${name}の注意事項です。`,
            image: imageUrl,
          };

          // 自治体作成のみの値
          const providerDivisionValues =
            !isCreateMerchant && providerDivisionList !== null
              ? {
                  providerDivisionId:
                    i === 0
                      ? providerDivisionList[i % providerDivisionList.length].id
                      : null, // 最初の1件を部門ありにする
                  status: isInactive
                    ? ActiveStatusEnum.INACTIVE
                    : ActiveStatusEnum.ACTIVE,
                }
              : undefined;

          // 加盟店作成のみの値
          const merchantValues = isCreateMerchant
            ? {
                applicationStatus:
                  PointRewardApplicationStatusOptions[
                    Math.min(i, PointEventApplicationStatusOptions.length - 1)
                  ],
                createdByMerchantId: merchant.id,
                status: isInactive
                  ? ActiveStatusEnum.INACTIVE
                  : i > PointEventApplicationStatusOptions.length
                    ? ActiveStatusEnum.ACTIVE
                    : ActiveStatusEnum.INACTIVE,
              }
            : undefined;

          return {
            ...commonValues,
            ...providerDivisionValues,
            ...merchantValues,
          } satisfies typeof pointRewards.$inferInsert;
        });
      }),
    )
    .returning({
      id: pointRewards.id,
      category: pointRewards.category,
      applicationStatus: pointRewards.applicationStatus,
      requiredPoint: pointRewards.requiredPoint,
    });

  return {
    pointRewardList,
    merchant,
    merchantStore,
  };
}

/**
 * 寄付のポイント交換
 *
 * @param userAccount ユーザー情報
 * @param pointRewardList ポイント交換商品リスト
 */
async function seedExchangeDonationPointReward({
  userAccount,
  pointRewardList,
}: {
  userAccount: {
    id: string;
    name: string;
  };
  pointRewardList: pointRewardListType[];
}) {
  // 交換履歴を作成
  const exchangeDonationPointRewardDonationList = await db
    .insert(pointRewardDonation)
    .values(
      pointRewardList.map((pointReward, index) => ({
        pointRewardId: pointReward.id,
        name: userAccount.name,
        count: index + 1,
      })),
    )
    .returning({
      id: pointRewardDonation.id,
      count: pointRewardDonation.count,
      pointRewardId: pointRewardDonation.pointRewardId,
    });

  // paymentOrderを作成
  const donationPaymentOrderList = await db
    .insert(paymentOrders)
    .values(
      pointRewardList.map(() => ({
        userAccountId: userAccount.id,
      })),
    )
    .returning({
      id: paymentOrders.id,
    });

  // 支払い情報を作成
  await db.insert(payments).values(
    exchangeDonationPointRewardDonationList.map(
      (pointRewardDonation, index) => ({
        type: PaymentTypeEnum.POINT_REWARD,
        pointRewardId: pointRewardDonation.pointRewardId,
        pointRewardDonationId: pointRewardDonation.id,
        status: ProcessStatusEnum.SUCCESS,
        price: pointRewardDonation.count * pointRewardList[index].requiredPoint,
        paymentOrderId: donationPaymentOrderList[index].id,
        userAccountId: userAccount.id,
        tranAt: now,
      }),
    ),
  );
}

/**
 * 商品のポイント交換
 */
async function seedExchangeProductPointReward({
  userAccount,
  pointRewardList,
}: {
  userAccount: {
    id: string;
    name: string;
    zip: string;
    prefecture: string;
    city: string;
    address1: string;
  };
  pointRewardList: pointRewardListType[];
}) {
  // 交換履歴を作成
  const exchangeProductPointRewardList = await db
    .insert(pointRewardShipments)
    .values(
      pointRewardList.map((pointReward, index) => ({
        pointRewardId: pointReward.id,
        count: index + 1,
        name: userAccount.name,
        zip: userAccount.zip,
        prefecture: userAccount.prefecture,
        city: userAccount.city,
        address1: userAccount.address1,
        shipped: index < 3, // 最初の3件のみ発送済み
        shippedAt: index < 3 ? new Date() : undefined,
      })),
    )
    .returning({
      id: pointRewardShipments.id,
      count: pointRewardShipments.count,
      pointRewardId: pointRewardShipments.pointRewardId,
    });

  // 支払い情報を作成
  const productPaymentOrderList = await db
    .insert(paymentOrders)
    .values(
      pointRewardList.map(() => ({
        userAccountId: userAccount.id,
      })),
    )
    .returning({ id: paymentOrders.id });

  // 支払い情報を作成
  await db.insert(payments).values(
    exchangeProductPointRewardList.map((pointRewardShipment, index) => ({
      type: PaymentTypeEnum.POINT_REWARD,
      pointRewardId: pointRewardShipment.pointRewardId,
      pointRewardShipmentId: pointRewardShipment.id,
      status: ProcessStatusEnum.SUCCESS,
      price: pointRewardShipment.count * pointRewardList[index].requiredPoint,
      paymentOrderId: productPaymentOrderList[index].id,
      userAccountId: userAccount.id,
      tranAt: now,
    })),
  );
}

async function seedExchangeCouponOrExperiencePointReward({
  userAccount,
  pointRewardList,
  merchant,
  merchantStore,
}: {
  userAccount: {
    id: string;
    name: string;
  };
  pointRewardList: pointRewardListType[];
  merchant: {
    id: string;
  };
  merchantStore: {
    name: string;
  };
}) {
  // 交換履歴を作成
  const exchangeCouponOrExperiencePointRewardList = await db
    .insert(pointRewardUsage)
    .values(
      pointRewardList.map((pointReward, index) => ({
        pointRewardId: pointReward.id,
        name: userAccount.name,
        used: index < 3, // 最初の3件のみ利用済み
        usedAt: index < 3 ? new Date() : undefined,
        merchantStoreName: index < 3 ? merchantStore.name : undefined,
      })),
    )
    .returning({
      id: pointRewardUsage.id,
      pointRewardId: pointRewardUsage.pointRewardId,
      name: pointRewardUsage.name,
      used: pointRewardUsage.used,
    });

  // paymentOrderを作成
  const couponOrExperiencePaymentOrderList = await db
    .insert(paymentOrders)
    .values(
      exchangeCouponOrExperiencePointRewardList.map(() => ({
        userAccountId: userAccount.id,
      })),
    )
    .returning({ id: paymentOrders.id });

  // 交換の支払い情報を作成
  await db.insert(payments).values(
    exchangeCouponOrExperiencePointRewardList.map(
      (pointRewardUsage, index) => ({
        type: PaymentTypeEnum.POINT_REWARD,
        pointRewardId: pointRewardUsage.pointRewardId,
        pointRewardUsageId: pointRewardUsage.id,
        status: ProcessStatusEnum.SUCCESS,
        price: pointRewardList[index].requiredPoint,
        paymentOrderId: couponOrExperiencePaymentOrderList[index].id,
        userAccountId: userAccount.id,
        tranAt: now,
        merchantId: merchant.id,
      }),
    ),
  );

  // 利用の支払い情報を作成
  const usedPointRewardUsageList =
    exchangeCouponOrExperiencePointRewardList.filter(
      (pointRewardUsage) => pointRewardUsage.used,
    );
  const usedPaymentOrderList = await db
    .insert(paymentOrders)
    .values(
      usedPointRewardUsageList.map(() => ({
        userAccountId: userAccount.id,
      })),
    )
    .returning({ id: paymentOrders.id });
  await db.insert(payments).values(
    usedPointRewardUsageList.map((pointRewardUsage, index) => ({
      type: PaymentTypeEnum.POINT_REWARD_USE,
      pointRewardId: pointRewardUsage.pointRewardId,
      pointRewardUsageId: pointRewardUsage.id,
      status: ProcessStatusEnum.SUCCESS,
      price: pointRewardList[index].requiredPoint,
      paymentOrderId: usedPaymentOrderList[index].id,
      userAccountId: userAccount.id,
      tranAt: now,
      merchantId: merchant.id,
      merchantStoreName: merchantStore.name,
    })),
  );
}

/**
 * OPギフトのポイント交換
 *
 * @param userAccount ユーザー情報
 * @param pointRewardList ポイント交換商品リスト
 */
export async function seedExchangeOPGiftPointReward({
  userAccount,
  pointRewardList,
}: {
  userAccount: {
    id: string;
    name: string;
  };
  pointRewardList: pointRewardListType[];
}) {
  if (pointRewardList.length === 0) {
    return;
  }

  // 各pointRewardに対応する未使用のギフトコードを取得
  const giftCodeMap = new Map<string, { id: string; giftCode: string }>();
  const giftCodeIdsToActivate: string[] = [];

  for (const pointReward of pointRewardList) {
    const [availableGiftCode] = await db
      .select({
        id: pointRewardOPGiftCardStocks.id,
        giftCode: pointRewardOPGiftCardStocks.giftCode,
      })
      .from(pointRewardOPGiftCardStocks)
      .where(
        and(
          eq(pointRewardOPGiftCardStocks.pointRewardId, pointReward.id),
          eq(pointRewardOPGiftCardStocks.activated, false),
          eq(pointRewardOPGiftCardStocks.deleted, false),
        ),
      )
      .limit(1);

    if (availableGiftCode) {
      giftCodeMap.set(pointReward.id, availableGiftCode);
      giftCodeIdsToActivate.push(availableGiftCode.id);
    } else {
      console.warn(
        `⚠️ pointRewardId: ${pointReward.id} に対応する未使用のギフトコードが見つかりませんでした。`,
      );
    }
  }

  if (giftCodeMap.size === 0) {
    console.warn("⚠️ 利用可能なOPギフトコードがありません。");
    return;
  }

  // 交換履歴を作成（利用可能なギフトコードの数だけ）
  const exchangeOPGiftPointRewardList = await db
    .insert(pointRewardOPGift)
    .values(
      Array.from(giftCodeMap.entries()).map(([pointRewardId, giftCode]) => ({
        pointRewardId,
        giftCode: giftCode.giftCode,
        expiresAt: addMonths(now, 1), // 発行から1ヶ月後が有効期限
        expirationLabel: opGiftConfig.expirationLabel,
      })),
    )
    .returning({
      id: pointRewardOPGift.id,
      pointRewardId: pointRewardOPGift.pointRewardId,
      giftCode: pointRewardOPGift.giftCode,
    });

  // 使用したギフトコードをactivate済みにする
  if (giftCodeIdsToActivate.length > 0) {
    await db
      .update(pointRewardOPGiftCardStocks)
      .set({
        activated: true,
        activatedAt: now,
      })
      .where(inArray(pointRewardOPGiftCardStocks.id, giftCodeIdsToActivate));
  }

  // paymentOrderを作成
  const opGiftPaymentOrderList = await db
    .insert(paymentOrders)
    .values(
      exchangeOPGiftPointRewardList.map(() => ({
        userAccountId: userAccount.id,
      })),
    )
    .returning({ id: paymentOrders.id });

  // 支払い情報を作成
  const pointRewardMap = new Map(pointRewardList.map((pr) => [pr.id, pr]));
  await db.insert(payments).values(
    exchangeOPGiftPointRewardList.map((pointRewardOPGift, index) => {
      const pointReward = pointRewardMap.get(pointRewardOPGift.pointRewardId);
      return {
        type: PaymentTypeEnum.POINT_REWARD,
        pointRewardId: pointRewardOPGift.pointRewardId,
        pointRewardOPGiftId: pointRewardOPGift.id,
        status: ProcessStatusEnum.SUCCESS,
        price: pointReward?.requiredPoint ?? 0,
        paymentOrderId: opGiftPaymentOrderList[index].id,
        userAccountId: userAccount.id,
        tranAt: now,
      };
    }),
  );
}

export async function seedPointRewardRelatedData({
  userAccountId,
}: {
  userAccountId: string;
}) {
  const [userAccount] = await db
    .select({
      id: userAccounts.id,
      name: userAccounts.name,
      zip: userAccounts.zip,
      prefecture: userAccounts.prefecture,
      city: userAccounts.city,
      address1: userAccounts.address1,
    })
    .from(userAccounts)
    .where(eq(userAccounts.id, userAccountId))
    .limit(1);

  // 自治体作成の場合
  const { pointRewardList, merchant, merchantStore } = await seedPointReward({
    isCreateMerchant: false,
  });
  // 加盟店作成の場合
  const { pointRewardList: providerPointRewardList } = await seedPointReward({
    isCreateMerchant: true,
  });

  // category別に格納
  const pointRewardListByCategory = [
    ...pointRewardList,
    ...providerPointRewardList,
  ]
    .filter(
      (pointReward) =>
        !pointReward.applicationStatus ||
        pointReward.applicationStatus ===
          PointRewardApplicationStatusEnum.APPROVED,
    ) // 加盟店作成で承認前の商品は除外
    .reduce(
      (acc, pointReward) => {
        acc[pointReward.category] = [
          ...(acc[pointReward.category] || []),
          pointReward,
        ];
        return acc;
      },
      {} as Record<PointRewardCategory, pointRewardListType[]>,
    );

  /**
   * 寄付のポイント交換
   */
  await seedExchangeDonationPointReward({
    userAccount,
    pointRewardList:
      pointRewardListByCategory[PointRewardCategoryEnum.DONATION],
  });

  /**
   * 商品のポイント交換
   */
  await seedExchangeProductPointReward({
    userAccount,
    pointRewardList: pointRewardListByCategory[PointRewardCategoryEnum.PRODUCT],
  });

  /**
   * クーポン・体験のポイント交換
   */
  await seedExchangeCouponOrExperiencePointReward({
    userAccount,
    pointRewardList: pointRewardListByCategory[PointRewardCategoryEnum.COUPON],
    merchant,
    merchantStore,
  });
}
