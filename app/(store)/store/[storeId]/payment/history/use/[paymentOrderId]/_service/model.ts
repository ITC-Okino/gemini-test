import { cuidSchema } from "@/core/lib/valibot/schemas/basic";
import { type InferInput, object } from "valibot";

/**
 * 返金処理の入力値のスキーマ。
 */
export const returnPaymentInputSchema = object({
  paymentId: cuidSchema,
  storeId: cuidSchema,
});

/**
 * 返金処理を実行するアクションの入力値の型。
 */
export type ReturnPaymentActionInput = InferInput<
  typeof returnPaymentInputSchema
>;
