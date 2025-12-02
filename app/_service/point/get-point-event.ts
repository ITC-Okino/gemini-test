import {
  db,
  merchants,
  pointCategories,
  pointEventToMerchantStore,
  pointEvents,
} from "@/db";
import { eq } from "drizzle-orm";

/**
 * ポイントイベントを1件取得する
 * 権限チェック不要。
 * 対象のポイントイベントが存在しない場合はnullを返す。
 */
export async function getPointEvent({
  pointEventId,
  includeMerchantStoreIds = true,
}: {
  pointEventId: string;
  includeMerchantStoreIds?: boolean;
}) {
  // 権限チェック不要

  // ポイントイベントと加盟店ストアIDを並列で取得
  const [pointEvent, merchantStoreIds] = await Promise.all([
    // ポイントイベントの取得
    db
      .select({
        id: pointEvents.id,
        name: pointEvents.name,
        rewardPoint: pointEvents.rewardPoint,
        merchantId: pointEvents.merchantId,
        providerDivisionId: pointEvents.providerDivisionId,
        pointCategoryId: pointEvents.pointCategoryId,
        pointCondition: pointEvents.pointCondition,
        limitPoint: pointEvents.limitPoint,
        validFrom: pointEvents.validFrom,
        validTo: pointEvents.validTo,
        latitude: pointEvents.latitude,
        longitude: pointEvents.longitude,
        description: pointEvents.description,
        applicationStatus: pointEvents.applicationStatus,
        pointCategory: {
          name: pointCategories.name,
        },
        merchant: {
          name: merchants.name,
        },
      })
      .from(pointEvents)
      .innerJoin(
        pointCategories,
        eq(pointEvents.pointCategoryId, pointCategories.id),
      )
      .leftJoin(merchants, eq(pointEvents.merchantId, merchants.id))
      .where(eq(pointEvents.id, pointEventId))
      .limit(1)
      .then(([result]) => result),

    // 対象店舗店の取得
    includeMerchantStoreIds
      ? db
          .select({
            merchantStoreId: pointEventToMerchantStore.merchantStoreId,
          })
          .from(pointEventToMerchantStore)
          .where(eq(pointEventToMerchantStore.pointEventId, pointEventId))
      : null,
  ]);

  if (!pointEvent) {
    return null;
  }

  const formattedMerchantStoreIds = includeMerchantStoreIds
    ? merchantStoreIds?.map((r) => r.merchantStoreId).filter((r) => r !== null)
    : [];

  return {
    id: pointEvent.id,
    name: pointEvent.name,
    rewardPoint: pointEvent.rewardPoint,
    limitPoint: pointEvent.limitPoint,
    pointCategoryId: pointEvent.pointCategoryId,
    pointCondition: pointEvent.pointCondition,
    merchantId: pointEvent.merchantId,
    applicationStatus: pointEvent.applicationStatus,
    validPeriod: {
      validFrom: pointEvent.validFrom,
      validTo: pointEvent.validTo,
    },
    mapPosition: {
      latitude: pointEvent.latitude,
      longitude: pointEvent.longitude,
    },
    description: pointEvent.description,
    pointCategory: pointEvent.pointCategory,
    providerDivision: {
      id: pointEvent.providerDivisionId,
    },
    merchantStoreIds: formattedMerchantStoreIds,
    merchant: {
      name: pointEvent.merchant?.name,
    },
  };
}

export type GetPointEventReturnType = Awaited<ReturnType<typeof getPointEvent>>;
