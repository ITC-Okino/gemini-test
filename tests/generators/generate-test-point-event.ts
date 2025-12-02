import { DateTime } from "@/core/lib/date";
import { db, pointEventToMerchantStore, pointEvents } from "@/db";
import {
  type PointEventApplicationStatusType,
  PointEventPointConditionEnum,
  type PointEventPointConditionType,
} from "@/db/schema/point.enum";
import { seed } from "@ngneat/falso";

/**
 * テスト用のポイントイベントデータを生成する関数のパラメーター
 */
export interface GenerateTestPointEventProps {
  seed?: string;
  pointCategoryId: string;
  providerDivisionId?: string;
  rewardPoint: number;
  pointCondition?: PointEventPointConditionType;
  limitPoint: number;
  latitude?: number;
  longitude?: number;
  name?: string;
  validFrom?: Date;
  validTo?: Date;
  description?: string;
  merchantId?: string;
  merchantStoreIds?: string[];
  applicationStatus?: PointEventApplicationStatusType;
}

/**
 * テスト用のポイントイベントデータを生成する。
 */
export async function generateTestPointEvent(
  props: GenerateTestPointEventProps,
) {
  if (props.seed) {
    seed(props.seed);
  }

  const now = DateTime.now();

  const result = await db.transaction(async (tx) => {
    // ポイントイベントを登録
    const pointEvent = await tx
      .insert(pointEvents)
      .values({
        name: props.name || "テストポイントイベント",
        description: props.description || "テストポイントイベントの説明",
        pointCategoryId: props.pointCategoryId,
        providerDivisionId: props.providerDivisionId || null,
        rewardPoint: props.rewardPoint,
        pointCondition:
          props.pointCondition || PointEventPointConditionEnum.ONCE_PER_DAY,
        limitPoint: props.limitPoint,
        latitude: props.latitude,
        longitude: props.longitude,
        validFrom: props.validFrom || now.toJSDate(),
        validTo: props.validTo || now.plus({ days: 30 }).toJSDate(),
        merchantId: props.merchantId || null,
        applicationStatus: props.applicationStatus || null,
      })
      .returning()
      .get();

    // ポイントイベントに店舗を関連付ける
    if (props.merchantStoreIds) {
      await tx.insert(pointEventToMerchantStore).values(
        props.merchantStoreIds?.map((storeId) => ({
          pointEventId: pointEvent.id,
          merchantStoreId: storeId,
        })) || [],
      );
    }

    return {
      ...pointEvent,
      merchantStoreIds: props.merchantStoreIds || [],
    };
  });

  return result;
}

/**
 * テスト用のポイントイベントデータを複数作成する。
 */
export async function generateTestPointEvents(
  length: number,
  props: (index: number) => GenerateTestPointEventProps,
) {
  return Promise.all(
    Array.from({ length }).map((_, index) =>
      generateTestPointEvent(props(index)),
    ),
  );
}
