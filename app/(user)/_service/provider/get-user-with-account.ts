import {
  type GetCurrentUserOptions,
  getCurrentUser,
} from "@/core/lib/auth/user/current";
import type {
  RegisteredUserWithAccount,
  UnregisteredUserWithAccount,
} from "./user-with-account";

/**
 * 一般利用者のユーザー情報を取得して返す。\
 * ログインしていない場合は null を返す。
 */
export async function getUserWithAccount(
  options?: GetCurrentUserOptions,
): Promise<RegisteredUserWithAccount | UnregisteredUserWithAccount | null> {
  const user = await getCurrentUser(options);

  // ログインしていない場合
  if (!user) {
    return null;
  }

  const userAccount = user.userAccount;

  // 自治体のユーザー登録がされていない場合
  if (!userAccount) {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      userAccount: null,
    };
  }

  // 自治体のユーザー登録がされている場合
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    userAccount: userAccount,
  };
}
