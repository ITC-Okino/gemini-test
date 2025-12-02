import type { BetterAuthClientPlugin } from "better-auth/types";
import { object, string } from "valibot";
import type { userAccountChangeEmailPlugin } from "./user-account-change-email";

/**
 * ユーザーアカウントのメールアドレスを変更する認証URLの有効期限。（秒）
 */
export const userAccountChangeEmailExpiresIn = 300;

/**
 * ユーザーアカウントのメールアドレスを変更する認証トークンの値のスキーマ。
 */
export const userAccountChangeEmailVerificationValueSchema = object({
  oldEmail: string(),
  newEmail: string(),
});

/**
 * ユーザーアカウントのメールアドレスを変更する認証クライアントプラグイン。
 *
 * @see {@link https://github.com/better-auth/better-auth/blob/main/packages/better-auth/src/plugins/magic-link/client.ts}
 */
export function userAccountChangeEmailClient() {
  return {
    id: "user-account-change-email",
    $InferServerPlugin: {} as typeof userAccountChangeEmailPlugin,
  } satisfies BetterAuthClientPlugin;
}
