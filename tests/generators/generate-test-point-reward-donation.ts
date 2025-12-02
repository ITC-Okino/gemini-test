import { db, pointRewardDonation } from "@/db";
import { seed } from "@ngneat/falso";

/**
 * テスト用のポイント交換商品(寄付)データを生成する関数のパラメーター
 */
export interface GenerateTestPointRewardDonationProps {
  seed?: string;
  pointRewardId?: string;
  name?: string;
  count?: number;
}

/**
 * テスト用のポイント交換商品(寄付)データを生成する。
 */
export async function generateTestPointRewardDonation(
  props: GenerateTestPointRewardDonationProps = {},
) {
  if (props.seed) {
    seed(props.seed);
  }

  return db
    .insert(pointRewardDonation)
    .values({
      pointRewardId: props.pointRewardId,
      name: props.name || "テスト寄付者名",
      count: props.count || 1,
    })
    .returning()
    .get();
}

/**
 * テスト用のポイント交換商品(寄付)データを複数作成する。
 */
export async function generateTestPointRewardDonations(
  length: number,
  props: (index: number) => GenerateTestPointRewardDonationProps,
) {
  return Promise.all(
    Array.from({ length }).map((_, index) =>
      generateTestPointRewardDonation(props(index)),
    ),
  );
}
