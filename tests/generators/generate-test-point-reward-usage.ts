import { db, pointRewardUsage } from "@/db";
import { seed } from "@ngneat/falso";

/**
 * テスト用のポイント交換利用データを生成する関数のパラメーター
 */
export interface GenerateTestPointRewardUsageProps {
  seed?: string;
  pointRewardId: string;
  name?: string;
  merchantStoreName?: string;
  used?: boolean;
  usedAt?: Date;
}

/**
 * テスト用のポイント交換利用データを生成する。
 */
export async function generateTestPointRewardUsage(
  props: GenerateTestPointRewardUsageProps,
) {
  if (props.seed) {
    seed(props.seed);
  }

  return db
    .insert(pointRewardUsage)
    .values({
      pointRewardId: props.pointRewardId,
      name: props.name || "テストユーザー",
      merchantStoreName: props.merchantStoreName || undefined,
      used: props.used || false,
      usedAt: props.usedAt,
    })
    .returning()
    .get();
}

/**
 * テスト用のポイント交換利用データを複数作成する。
 */
export async function generateTestPointRewardUsages(
  length: number,
  props: (index: number) => GenerateTestPointRewardUsageProps,
) {
  return Promise.all(
    Array.from({ length }).map((_, index) =>
      generateTestPointRewardUsage(props(index)),
    ),
  );
}
