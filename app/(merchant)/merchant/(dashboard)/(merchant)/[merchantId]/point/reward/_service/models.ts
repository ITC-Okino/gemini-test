import {
  cuidSchema,
  descriptionSchema,
  nameSchema,
  numberSchema,
} from "@/core/lib/valibot/schemas/basic";
import { dateSchema } from "@/core/lib/valibot/schemas/date";
import { booleanSchema } from "@/core/lib/valibot/schemas/primitive";
import { PointRewardCategoryEnum } from "@/db/schema/point.enum";
import {
  type InferOutput,
  enum as enum_,
  minLength,
  minValue,
  nullish,
  number,
  object,
  optional,
  pipe,
  string,
} from "valibot";

// limitCount用のスキーマ（0以上の数値を許可、nullも許可）
const limitCountSchema = nullish(
  pipe(
    number("数値を入力してください。"),
    minValue(0, "0以上の数値を入力してください。"),
  ),
);

/**
 * ポイント交換商品を追加するためのモデル
 */
export const CreatePointRewardModel = object({
  // 商品名
  name: nameSchema,
  // 画像
  image: string("画像を選択してください。"),
  // 商品種別
  category: enum_(
    {
      [PointRewardCategoryEnum.COUPON]: PointRewardCategoryEnum.COUPON,
      [PointRewardCategoryEnum.EXPERIENCE]: PointRewardCategoryEnum.EXPERIENCE,
    },
    "商品種別を選択してください。",
  ),
  // 交換ポイント数
  requiredPoint: numberSchema,
  // 対象店舗
  merchantStore: optional(
    object({
      id: cuidSchema,
    }),
  ),
  // 上限数
  limitCount: limitCountSchema,
  // 交換終了日
  rewardEndAt: dateSchema,
  // 利用期限
  validUntil: optional(dateSchema),
  // 詳細
  description: pipe(
    descriptionSchema,
    minLength(1, "詳細を入力してください。"),
  ),
  // 注意事項
  notice: optional(descriptionSchema),
  // 作成加盟店
  createdByMerchantId: cuidSchema,
});

// type
export type CreatePointRewardModelType = InferOutput<
  typeof CreatePointRewardModel
>;

/**
 * ポイント交換商品を更新するためのモデル
 */
export const UpdatePointRewardModel = object({
  // ポイント交換商品ID
  id: cuidSchema,
  // 商品名
  name: optional(nameSchema),
  // 画像
  image: optional(string("画像を選択してください。")),
  // 商品種別
  category: optional(
    enum_(
      {
        [PointRewardCategoryEnum.COUPON]: PointRewardCategoryEnum.COUPON,
        [PointRewardCategoryEnum.EXPERIENCE]:
          PointRewardCategoryEnum.EXPERIENCE,
      },
      "商品種別を選択してください。",
    ),
  ),
  // 対象店舗
  merchantStore: nullish(
    object({
      id: cuidSchema,
    }),
  ),
  // 交換ポイント数
  requiredPoint: optional(numberSchema),
  // 上限数
  limitCount: limitCountSchema,
  // 交換終了日
  rewardEndAt: optional(dateSchema),
  // 利用期限
  validUntil: nullish(dateSchema),
  // 詳細
  description: optional(
    pipe(descriptionSchema, minLength(1, "詳細を入力してください。")),
  ),
  // 注意事項
  notice: nullish(descriptionSchema),
  // 作成加盟店
  createdByMerchantId: cuidSchema,
});

// type
export type UpdatePointRewardModelType = InferOutput<
  typeof UpdatePointRewardModel
>;

/**
 * ポイント交換商品の申請ステータスを申請に更新するためのモデル
 */
export const ApplyPointRewardModel = object({
  id: string(),
});

export type ApplyPointRewardModelType = InferOutput<
  typeof ApplyPointRewardModel
>;

/**
 * ポイント交換商品の公開、非公開を切り替えるためのモデル
 */
export const PublishPointRewardModel = object({
  id: cuidSchema,
  merchantId: cuidSchema,
  published: booleanSchema,
});

// type
export type PublishPointRewardModelType = InferOutput<
  typeof PublishPointRewardModel
>;
