import { forbidden } from "next/navigation";
import { getUserWithAccount } from "./get-user-with-account";
import type { RegisteredUserWithAccount } from "./user-with-account";

/**
 * 一般利用者のユーザー情報を取得して返す。\
 * ログインしていない場合は forbidden エラーをスローする。
 */
export async function checkUserWithAccount(): Promise<RegisteredUserWithAccount> {
  const user = await getUserWithAccount();

  if (!user || !user.userAccount) {
    return forbidden();
  }

  return user;
}
