import * as AuthSession from "@/core/lib/auth/provider";
import { vi } from "vitest";

/**
 * サーバーコンポーネントやAPIルートのテストで、getCurrentUserをモック化する
 * @param user
 * @returns
 */
export default function mockGetAuth(auth: AuthSession.Auth | null) {
  return vi.spyOn(AuthSession, "getAuth").mockImplementation(async () => auth);
}
