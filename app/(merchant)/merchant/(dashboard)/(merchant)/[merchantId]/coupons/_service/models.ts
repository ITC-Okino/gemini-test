/**
 * クーポン管理のバリデーションモデル定義
 */
import {
  cuidSchema,
  descriptionSchema,
  nameSchema,
  numberSchema,
  requiredDescriptionSchema,
} from "@/core/lib/valibot/schemas/basic";
import { dateSchema } from "@/core/lib/valibot/schemas/date";
import { MerchantCouponTypeEnum } from "@/db/schema/coupon.enum";
import {
  type InferOutput,
  enum_,
  nullish,
  object,
  optional,
  string,
} from "valibot";

/**
 * クーポン新規作成時のバリデーションモデル
 */
export const CreateMerchantCouponModel = object({
  // merchantId
  merchantId: cuidSchema,
  // クーポン名
  name: nameSchema,
  // 説明文
  description: requiredDescriptionSchema,
  // クーポン種別
  type: enum_(MerchantCouponTypeEnum, "クーポン種別を選択してください"),
  // 割引額
  discountAmount: numberSchema,
  // 利用条件
  terms: optional(descriptionSchema),
  // 注意事項
  notes: optional(descriptionSchema),
  // 有効期限
  expiresAt: dateSchema,
  // 対象店舗
  merchantStoreId: string("対象店舗を選択してください"),
});

export type CreateMerchantCouponModelType = InferOutput<
  typeof CreateMerchantCouponModel
>;

/**
 * クーポン更新時のバリデーションモデル
 */
export const UpdateMerchantCouponModel = object({
  id: cuidSchema,
  // クーポン名
  name: optional(nameSchema),
  // 説明文
  description: optional(requiredDescriptionSchema),
  // クーポン種別
  type: optional(
    enum_(MerchantCouponTypeEnum, "クーポン種別を選択してください"),
  ),
  // 割引額
  discountAmount: optional(numberSchema),
  // 利用条件
  terms: nullish(descriptionSchema),
  // 注意事項
  notes: nullish(descriptionSchema),
  // 有効期限
  expiresAt: optional(dateSchema),
  // 対象店舗
  merchantStoreId: optional(string()),
});

export type UpdateMerchantCouponModelType = InferOutput<
  typeof UpdateMerchantCouponModel
>;
