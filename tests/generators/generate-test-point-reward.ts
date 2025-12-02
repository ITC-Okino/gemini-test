import { type ActiveStatus, db, pointRewards } from "@/db";
import type {
  PointRewardApplicationStatusType,
  PointRewardCategory,
} from "@/db/schema/point.enum";
import { seed } from "@ngneat/falso";

type PointRewardCategoryWithMerchantId =
  | {
      category: Extract<PointRewardCategory, "COUPON" | "EXPERIENCE">;
      merchantId: string;
    }
  | {
      category: Extract<
        PointRewardCategory,
        "PRODUCT" | "DONATION" | "OP_GIFT"
      >;
      merchantId?: undefined;
    };

/**
 * テスト用のポイント交換商品データを生成する関数のパラメーター
 */
export type GenerateTestPointRewardProps = PointRewardCategoryWithMerchantId & {
  seed?: string;
  status?: ActiveStatus;
  applicationStatus?: PointRewardApplicationStatusType;
  providerDivisionId?: string;
  name?: string;
  image?: string;
  description?: string;
  notice?: string;
  limitCount?: number;
  requiredPoint?: number;
  rewardEndAt?: Date;
  validUntil?: Date;
  createdAt?: Date;
  merchantStoreId?: string;
  createdByMerchantId?: string;
};

/**
 * テスト用のポイント交換商品データを生成する。
 */
export async function generateTestPointReward(
  props: GenerateTestPointRewardProps,
) {
  if (props.seed) {
    seed(props.seed);
  }

  return db
    .insert(pointRewards)
    .values({
      status: props.status || "ACTIVE",
      applicationStatus: props.applicationStatus || "APPROVED",
      category: props.category,
      providerDivisionId: props.providerDivisionId,
      name: props.name || "テスト特典",
      image: props.image || "https://placehold.jp/150x150.png",
      description: props.description || "説明文",
      notice: props.notice || "注意事項",
      limitCount: props.limitCount,
      validUntil: props.validUntil,
      requiredPoint: props.requiredPoint || 100,
      rewardEndAt:
        props.rewardEndAt || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      createdAt: props.createdAt,
      merchantId: props.merchantId,
      merchantStoreId: props.merchantStoreId,
      createdByMerchantId: props.createdByMerchantId,
    })
    .returning()
    .get();
}

/**
 * テスト用のポイント交換商品データを複数作成する。
 */
export async function generateTestPointRewards(
  length: number,
  props: (index: number) => GenerateTestPointRewardProps,
) {
  return Promise.all(
    Array.from({ length }).map((_, index) =>
      generateTestPointReward(props(index)),
    ),
  );
}
