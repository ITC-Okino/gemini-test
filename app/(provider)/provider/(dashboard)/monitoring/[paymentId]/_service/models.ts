import {
  cuidSchema,
  descriptionSchema,
} from "@/core/lib/valibot/schemas/basic";
import { type InferOutput, boolean, nullable, object } from "valibot";

/**
 * マニュアル更新用のモデル
 */
export const SetManualConfirmModel = object({
  // paymentTransactionId
  id: cuidSchema,
  // エラーハンドリング情報
  paymentTransactionErrorHandlings: nullable(
    object({
      // マニュアル確認済み
      manualConfirmed: boolean(),
      // マニュアル確認時のメモ
      manualConfirmedMemo: descriptionSchema,
    }),
  ),
});

export type SetManualConfirmModelType = InferOutput<
  typeof SetManualConfirmModel
>;
