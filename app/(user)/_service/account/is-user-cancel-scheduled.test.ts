import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import mockGetCurrentUser from "@/tests/mocks/mock-get-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { isUserCancelScheduled } from "./is-user-cancel-scheduled";

describe("isUserCancelScheduled", async () => {
  afterAll(() => {
    // モックのリセット
    vi.resetAllMocks();
  });

  it("退会予定がない場合, false が返される", async () => {
    const testUserWithAccount = await generateTestUserWithAccount();
    mockGetCurrentUser(testUserWithAccount);

    const result = await isUserCancelScheduled();
    expect(result).toBe(false);
  });

  it("退会予定がある場合, true が返される", async () => {
    const testUserWithAccount = await generateTestUserWithAccount({
      userAccount: { cancelScheduledDate: new Date().toISOString() },
    });
    mockGetCurrentUser(testUserWithAccount);

    const result = await isUserCancelScheduled();
    expect(result).toBe(true);
  });

  it("ユーザーアカウントが存在しない場合, false が返される", async () => {
    // 存在しないユーザーIDを持つユーザーを生成
    const testUserWithAccount = await generateTestUserWithAccount();
    mockGetCurrentUser({
      ...testUserWithAccount,
      id: "non-existent-user-id",
    });

    const result = await isUserCancelScheduled();
    expect(result).toBe(false);
  });
});
