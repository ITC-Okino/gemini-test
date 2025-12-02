import { emailSchema } from "@/core/lib/valibot/schemas/basic";
import { check, forward, object, pipe } from "valibot";

/**
 * メールアドレス変更フォームのバリデーションモデル
 */
export const ChangeEmailModel = pipe(
  object({
    newEmail: emailSchema,
    oldEmail: emailSchema,
  }),
  forward(
    check(
      (input) => input.newEmail.toLowerCase() !== input.oldEmail.toLowerCase(),
      "現在のメールアドレスと同じメールアドレスには変更できません。",
    ),
    ["newEmail"],
  ),
);
