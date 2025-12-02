import { vi } from "vitest";
import * as GetProviderMember from "../get-user-with-account";
import type {
  RegisteredUserWithAccount,
  UnregisteredUserWithAccount,
} from "../user-with-account";

/**
 * サーバーコンポーネントやAPIルートのテストで、getProviderMember をモック化する
 *
 * @param user ユーザー
 * @returns
 */
export default function mockGetUserWithAccount(
  user: RegisteredUserWithAccount | UnregisteredUserWithAccount | null,
) {
  return vi
    .spyOn(GetProviderMember, "getUserWithAccount")
    .mockImplementation(async () => user);
}
