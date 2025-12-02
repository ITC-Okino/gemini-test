import { db, pointRewardShipments } from "@/db";
import { seed } from "@ngneat/falso";

/**
 * テスト用のポイント交換出荷データを生成する関数のパラメーター
 */
export interface GenerateTestPointRewardShipmentProps {
  seed?: string;
  pointRewardId?: string;
  name?: string;
  zip?: string;
  prefecture?: string;
  city?: string;
  address1?: string;
  count?: number;
  shipped?: boolean;
  shippedAt?: Date;
}

/**
 * テスト用のポイント交換出荷データを生成する。
 */
export async function generateTestPointRewardShipment(
  props: GenerateTestPointRewardShipmentProps = {},
) {
  if (props.seed) {
    seed(props.seed);
  }

  return db
    .insert(pointRewardShipments)
    .values({
      pointRewardId: props.pointRewardId,
      name: props.name || "テストユーザー",
      zip: props.zip || "123-4567",
      prefecture: props.prefecture || "東京都",
      city: props.city || "渋谷区",
      address1: props.address1 || "代々木1-1-1",
      count: props.count || 1,
      shipped: props.shipped || false,
      shippedAt: props.shippedAt,
    })
    .returning()
    .get();
}

/**
 * テスト用のポイント交換出荷データを複数作成する。
 */
export async function generateTestPointRewardShipments(
  length: number,
  props: (index: number) => GenerateTestPointRewardShipmentProps,
) {
  return Promise.all(
    Array.from({ length }).map((_, index) =>
      generateTestPointRewardShipment(props(index)),
    ),
  );
}
