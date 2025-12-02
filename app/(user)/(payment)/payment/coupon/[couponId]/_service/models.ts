import {
  cuidSchema,
  nameSchema,
  numberSchema,
} from "@/core/lib/valibot/schemas/basic";
import { type InferOutput, object } from "valibot";

/**
 * クーポン履歴を新規作成するためのモデル
 */
export const CreateCouponUsageModel = object({
  // クーポンID
  merchantCouponId: cuidSchema,
  // 利用店舗名
  merchantStoreName: nameSchema,
  // 割引金額
  discountAmount: numberSchema,
});

// type
export type CreateCouponUsageModelType = InferOutput<
  typeof CreateCouponUsageModel
>;

/**
 * クーポン履歴を更新するためのモデル
 */
export const UpdateCouponUsageModel = object({
  // クーポン利用履歴ID
  merchantCouponUsageId: cuidSchema,
});

// type
export type UpdateCouponUsageModelType = InferOutput<
  typeof UpdateCouponUsageModel
>;
