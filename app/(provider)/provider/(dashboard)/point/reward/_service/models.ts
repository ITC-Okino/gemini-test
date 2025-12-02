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
  // 部門
  providerDivision: optional(
    object({
      id: cuidSchema,
    }),
  ),
  // 画像
  image: string("画像を選択してください。"),
  // 商品種別
  category: enum_(PointRewardCategoryEnum, "商品種別を選択してください。"),
  // 交換ポイント数
  requiredPoint: numberSchema,
  // 対象加盟店
  merchant: optional(
    object({
      merchant: object({
        id: cuidSchema,
      }),
      merchantStore: optional(
        object({
          id: cuidSchema,
        }),
      ),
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
});

// type
export type CreatePointRewardModelType = InferOutput<
  typeof CreatePointRewardModel
>;

/**
 * ポイント交換商品を更新するためのモデル
 */
export const UpdatePointRewardModel = object({
  // ID
  id: cuidSchema,
  // 商品名
  name: optional(nameSchema),
  // 画像
  image: optional(string("画像を選択してください。")),
  // 交換ポイント数
  requiredPoint: optional(numberSchema),
  // 上限数
  limitCount: nullish(limitCountSchema),
  // 交換終了日
  rewardEndAt: optional(dateSchema),
  // 利用期限
  validUntil: nullish(dateSchema),
  // 詳細
  description: optional(descriptionSchema),
  // 注意事項
  notice: nullish(descriptionSchema),
});

// type
export type UpdatePointRewardModelType = InferOutput<
  typeof UpdatePointRewardModel
>;

/**
 * ポイント交換商品の公開、非公開を切り替えるためのモデル
 */
export const PublishPointRewardModel = object({
  id: cuidSchema,
  published: booleanSchema,
});

// type
export type PublishPointRewardModelType = InferOutput<
  typeof PublishPointRewardModel
>;

/**
 * 加盟店の店舗を取得するためのモデル
 */
export const GetMerchantStoresModel = object({
  merchantId: cuidSchema,
});

// type
export type GetMerchantStoresModelType = InferOutput<
  typeof GetMerchantStoresModel
>;
