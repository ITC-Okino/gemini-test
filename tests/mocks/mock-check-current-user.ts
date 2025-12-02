import * as AuthSession from "@/core/lib/auth/user/current";
import type { SessionUser } from "@/core/lib/auth/user/session";
import { vi } from "vitest";

/**
 * サーバーコンポーネントやAPIルートのテストで、checkCurrentUserをモック化する
 * @param user
 * @returns
 */
export default function mockCheckCurrentUser(user: SessionUser) {
  return vi
    .spyOn(AuthSession, "checkCurrentUser")
    .mockImplementation(async () => user);
}
