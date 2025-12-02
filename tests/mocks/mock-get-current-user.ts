import * as AuthSession from "@/core/lib/auth/user/current";
import type { SessionUser } from "@/core/lib/auth/user/session";
import { vi } from "vitest";

/**
 * サーバーコンポーネントやAPIルートのテストで、getCurrentUserをモック化する
 * @param user
 * @returns
 */
export default function mockGetCurrentUser(user: SessionUser | null) {
  return vi
    .spyOn(AuthSession, "getCurrentUser")
    .mockImplementation(async () => user);
}
