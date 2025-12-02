import { cuidSchema } from "@/core/lib/valibot/schemas/basic";
import { type InferOutput, object } from "valibot";

/**
 * 利用者アカウントのカード情報を取得するためのモデル
 */
export const getUserAccountCardInfoModel = object({
  userAccountId: cuidSchema,
});

export type GetUserAccountCardInfoModelType = InferOutput<
  typeof getUserAccountCardInfoModel
>;
