import type { Auth } from "@/core/lib/auth/provider";
import { DateTime } from "@/core/lib/date";
import mockGetAuth from "@/tests/mocks/mock-get-auth";
import { afterAll, describe, expect, it, vi } from "vitest";
import { loginVerifiedTermSeconds } from "./constants";
import { isRecentlySignedIn } from "./is-recently-signed-in";

describe("isRecentlySignedIn", async () => {
  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("最近サインインした場合は true を返す", async () => {
    // 最近のログイン日時を設定
    const recentDate = DateTime.now()
      .minus({ seconds: loginVerifiedTermSeconds / 2 })
      .toJSDate();

    // getAuth をモック化
    mockGetAuth({ session: { createdAt: recentDate } } as Auth);

    const result = await isRecentlySignedIn();
    expect(result).toBe(true);
  });

  it("最近サインインしていない場合は false を返す", async () => {
    // 古いログイン日時を設定
    const oldDate = DateTime.now()
      .minus({ seconds: loginVerifiedTermSeconds * 2 })
      .toJSDate();

    mockGetAuth({ session: { createdAt: oldDate } } as Auth);

    const result = await isRecentlySignedIn();
    expect(result).toBe(false);
  });

  it("認証情報がない場合は false を返す", async () => {
    mockGetAuth(null);

    const result = await isRecentlySignedIn();
    expect(result).toBe(false);
  });
});
