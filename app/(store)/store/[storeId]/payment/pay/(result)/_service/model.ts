import { type InferInput, object, string } from "valibot";

/**
 * レシートメール送信を実行するためのモデル。
 */
export const SendPaymentReceiptMailModel = object({
  storeId: string(),
  paymentId: string(),
});

export type SendPaymentReceiptMailModelType = InferInput<
  typeof SendPaymentReceiptMailModel
>;
