import {
  cuidSchema,
  emailSchema,
  nameSchema,
} from "@/core/lib/valibot/schemas/basic";
import { hiraganaSchema } from "@/core/lib/valibot/schemas/kana";
import { ActiveStatusEnum } from "@/db/schema/user.enum";
import {
  type InferOutput,
  enum_,
  forwardAsync,
  object,
  optional,
  partialCheckAsync,
  pipeAsync,
} from "valibot";
import { checkUniqueEmailAction } from "./check-unique-email-action";

const uniqueEmailError = "既に使用されているメールアドレスです";

/**
 * 加盟店メンバー追加
 */
export const CreateMerchantMemberModel = pipeAsync(
  object({
    // 加盟店のID
    merchantId: cuidSchema,
    // 氏名
    name: nameSchema,
    // ふりがな
    nameKana: hiraganaSchema,
    // メールアドレス
    user: object({
      // メールアドレス
      email: emailSchema,
    }),
    // ステータス
    status: enum_(ActiveStatusEnum),
  }),
  forwardAsync(
    partialCheckAsync(
      [["merchantId"], ["user", "email"]],
      (input) => checkUniqueEmailAction(input.merchantId, input.user.email),
      uniqueEmailError,
    ),
    ["user", "email"],
  ),
);

/**
 * CreateMerchantMemberModelの型定義
 */
export type CreateMerchantMemberModelType = InferOutput<
  typeof CreateMerchantMemberModel
>;

/**
 * 加盟店メンバー更新
 */
export const UpdateMerchantMemberModel = pipeAsync(
  object({
    // メンバーID
    id: cuidSchema,
    // 加盟店のID
    merchantId: cuidSchema,
    // 氏名（オプション）
    name: optional(nameSchema),
    // ふりがな（オプション）
    nameKana: optional(hiraganaSchema),
    // メールアドレス（オプション）
    user: optional(
      object({
        // メールアドレス
        email: emailSchema,
      }),
    ),
  }),
  forwardAsync(
    partialCheckAsync(
      [["merchantId"], ["user", "email"]],
      (input) =>
        input.user?.email
          ? checkUniqueEmailAction(input.merchantId, input.user.email)
          : true,
      uniqueEmailError,
    ),
    ["user", "email"],
  ),
);

/**
 * UpdateMerchantMemberModelの型定義
 */
export type UpdateMerchantMemberModelType = InferOutput<
  typeof UpdateMerchantMemberModel
>;
