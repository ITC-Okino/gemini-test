import {
  cuidSchema,
  emailSchema,
  nameSchema,
} from "@/core/lib/valibot/schemas/basic";
import { hiraganaSchema } from "@/core/lib/valibot/schemas/kana";
import { ActiveStatusEnum, ProviderMemberRoleEnum } from "@/db/enum";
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
const roleValidationError = "権限を選択してください";

/**
 * 自治体メンバーを新規作成するためのモデル
 */
export const CreateProviderMemberModel = pipeAsync(
  object({
    // 氏名
    name: nameSchema,
    // ふりがな
    nameKana: hiraganaSchema,
    // 権限
    role: enum_(ProviderMemberRoleEnum, roleValidationError),
    // メールアドレス
    user: object({
      email: emailSchema,
    }),
  }),
  forwardAsync(
    partialCheckAsync(
      [["user", "email"]],
      (input) => checkUniqueEmailAction(input.user.email),
      uniqueEmailError,
    ),
    ["user", "email"],
  ),
);

// type
export type CreateProviderMemberModelType = InferOutput<
  typeof CreateProviderMemberModel
>;

/**
 * 自治体メンバーを更新するためのモデル
 */
export const UpdateProviderMemberModel = pipeAsync(
  object({
    // 自治体ユーザーID
    id: cuidSchema,
    // 氏名
    name: optional(CreateProviderMemberModel.entries.name),
    // ふりがな
    nameKana: optional(CreateProviderMemberModel.entries.nameKana),
    // 権限
    role: optional(enum_(ProviderMemberRoleEnum, roleValidationError)),
    // メールアドレス
    user: optional(CreateProviderMemberModel.entries.user),
  }),
  forwardAsync(
    partialCheckAsync(
      [["user", "email"]],
      (input) =>
        input.user?.email ? checkUniqueEmailAction(input.user.email) : true,
      uniqueEmailError,
    ),
    ["user", "email"],
  ),
);

// type
export type UpdateProviderMemberModelType = InferOutput<
  typeof UpdateProviderMemberModel
>;

/**
 * 自治体メンバーのアクティブ状態を更新する際のモデル
 */
export const ChangeProviderMemberActiveModel = object({
  // 自治体ユーザーID
  id: cuidSchema,
  // ステータス
  status: enum_(ActiveStatusEnum),
});

export type ChangeProviderMemberActiveModelType = InferOutput<
  typeof ChangeProviderMemberActiveModel
>;
