import { cuidSchema } from "@/core/lib/valibot/schemas/basic";
import { type InferOutput, number, object, pipe } from "valibot";

/**
 * OPギフトコードアラート設定のモデル
 */
export const SetOPGiftCardStockAlertModel = object({
  pointRewardId: cuidSchema,
  alertThreshold: pipe(number()),
});

export type SetOPGiftCardStockAlertModelType = InferOutput<
  typeof SetOPGiftCardStockAlertModel
>;
