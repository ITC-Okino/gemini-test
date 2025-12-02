import { descriptionSchema } from "@/core/lib/valibot/schemas/basic";
import { type InferOutput, minLength, object, pipe, string } from "valibot";

/**
 * ポイント交換商品を承認するためのモデル
 */
export const ApprovePointRewardModel = object({
  pointRewardId: string(),
  merchantId: string(),
});

export type ApprovePointRewardModelType = InferOutput<
  typeof ApprovePointRewardModel
>;

/**
 * ポイント交換商品を却下するためのモデル
 */
export const RejectPointRewardModel = object({
  pointRewardId: string(),
  merchantId: string(),
  rejectionReason: pipe(
    descriptionSchema,
    minLength(1, "却下理由を入力してください。"),
  ),
});

export type RejectPointRewardModelType = InferOutput<
  typeof RejectPointRewardModel
>;
