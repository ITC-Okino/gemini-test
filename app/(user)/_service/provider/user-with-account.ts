import type { SessionUser } from "@/core/lib/auth/user/session";

/**
 * 認証済みの利用者ユーザー情報の型。
 */
export type RegisteredUserWithAccount = {
  id: string;
  name: string | null;
  email: string;
  userAccount: NonNullable<SessionUser["userAccount"]>;
};

/**
 * 未認証の利用者ユーザー情報の型。
 */
export type UnregisteredUserWithAccount = Omit<
  RegisteredUserWithAccount,
  "userAccount"
> & {
  userAccount: null;
};
