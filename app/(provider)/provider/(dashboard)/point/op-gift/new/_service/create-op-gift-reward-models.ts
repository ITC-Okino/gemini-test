import {
  cuidSchema,
  nameSchema,
  numberSchema,
} from "@/core/lib/valibot/schemas/basic";
import { dateSchema } from "@/core/lib/valibot/schemas/date";
import { booleanSchema } from "@/core/lib/valibot/schemas/primitive";
import * as v from "valibot";

/**
 * OPギフト商品作成モデル
 */
export const CreateOPGiftRewardModel = v.object({
  name: nameSchema,
  // 画像（オプション：未指定時はデフォルト画像を使用）
  image: v.optional(v.string("画像を選択してください。")),
  requiredPoint: numberSchema,
  rewardEndAt: dateSchema,
});

export type CreateOPGiftRewardModelType = v.InferOutput<
  typeof CreateOPGiftRewardModel
>;

/**
 * OPギフト商品更新モデル
 */
export const UpdateOPGiftRewardModel = v.object({
  id: cuidSchema,
  name: v.optional(nameSchema),
  // 画像（オプション）
  image: v.optional(v.string("画像を選択してください。")),
  requiredPoint: v.optional(numberSchema),
  rewardEndAt: v.optional(dateSchema),
});

export type UpdateOPGiftRewardModelType = v.InferOutput<
  typeof UpdateOPGiftRewardModel
>;

/**
 * OPギフト商品の公開、非公開を切り替えるためのモデル
 */
export const PublishOPGiftRewardModel = v.object({
  id: cuidSchema,
  published: booleanSchema,
});

export type PublishOPGiftRewardModelType = v.InferOutput<
  typeof PublishOPGiftRewardModel
>;
