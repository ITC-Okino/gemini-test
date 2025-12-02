import { cuidSchema } from "@/core/lib/valibot/schemas/basic";
import { type InferInput, object } from "valibot";

/**
 * チャージ取消処理の入力値のスキーマ。
 */
export const chargeCancelPaymentInputSchema = object({
  paymentId: cuidSchema,
  storeId: cuidSchema,
});

/**
 * チャージ取消処理を実行するアクションの入力値の型。
 */
export type ChargeCancelPaymentActionInput = InferInput<
  typeof chargeCancelPaymentInputSchema
>;
