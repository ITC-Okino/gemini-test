import {
  db,
  merchantStores,
  merchants,
  pointRewards,
  providerDivisions,
} from "@/db";
import { ActiveStatusEnum } from "@/db/enum";
import { and, eq } from "drizzle-orm";

/**
 * [概要]
 * ポイント交換商品の詳細情報を取得する
 */
export async function getPointReward(rewardId: string) {
  // ポイント交換商品を取得
  const reward = await db
    .select({
      id: pointRewards.id,
      name: pointRewards.name,
      description: pointRewards.description,
      notice: pointRewards.notice,
      image: pointRewards.image,
      requiredPoint: pointRewards.requiredPoint,
      category: pointRewards.category,
      validUntil: pointRewards.validUntil,
      limitCount: pointRewards.limitCount,
      endAt: pointRewards.rewardEndAt,
      merchantId: pointRewards.merchantId,
      createdByMerchantId: pointRewards.createdByMerchantId,
      providerDivision: {
        name: providerDivisions.name,
      },
      merchant: {
        name: merchants.name,
        status: merchants.status,
      },
      store: {
        id: merchantStores.id,
        name: merchantStores.name,
        status: merchantStores.status,
        genre: merchantStores.genre,
        published: merchantStores.published,
      },
    })
    .from(pointRewards)
    .leftJoin(
      providerDivisions,
      eq(pointRewards.providerDivisionId, providerDivisions.id),
    )
    .leftJoin(
      merchantStores,
      eq(pointRewards.merchantStoreId, merchantStores.id),
    )
    .leftJoin(merchants, eq(pointRewards.merchantId, merchants.id))
    .where(
      and(
        eq(pointRewards.id, rewardId),
        eq(pointRewards.status, ActiveStatusEnum.ACTIVE),
        // NOTE: 日付は Client と処理側でチェックするためここでは省く
      ),
    )
    .limit(1)
    .get();

  // ポイント交換商品が存在しない場合
  if (!reward) {
    throw new Error("ポイント交換商品が存在しません。");
  }

  // 使える店舗が有効な状態であるか
  const isStoreActive =
    reward.store?.status === ActiveStatusEnum.ACTIVE &&
    reward.store?.published === true &&
    reward.merchant?.status === ActiveStatusEnum.ACTIVE;

  return {
    ...reward,
    // 店舗が無効または非公開の場合はnullを設定
    store: isStoreActive ? reward.store : null,
  };
}

// 戻り値の型
export type GetPointRewardType = Awaited<ReturnType<typeof getPointReward>>;
