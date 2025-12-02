import { type InferInput, object, string } from "valibot";

/**
 * 手動ポイント付与の入力値のスキーマ
 */
export const grantManualPointInputSchema = object({
  pointEventId: string(),
  userAccountId: string(),
});

export type GrantManualPointInput = InferInput<
  typeof grantManualPointInputSchema
>;
