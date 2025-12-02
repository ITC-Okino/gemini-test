import { forbidden } from "next/navigation";
import { vi } from "vitest";
import * as CheckProviderMember from "../check-user-with-account.ts.js";
import type { RegisteredUserWithAccount } from "../user-with-account.js";

/**
 * サーバーコンポーネントやAPIルートのテストで、checkProviderMember をモック化する
 *
 * @param user 認証済みユーザー | null - nullの場合は未ログイン状態をシミュレート
 * @returns
 */
export default function mockCheckUserWithAccount(
  user: RegisteredUserWithAccount | null,
) {
  return vi
    .spyOn(CheckProviderMember, "checkUserWithAccount")
    .mockImplementation(async () => {
      if (user === null) {
        forbidden();
      }
      return user;
    });
}
