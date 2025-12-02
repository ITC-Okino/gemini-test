import { PointUsagePreferenceEnum } from "@/db";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { afterAll, describe, expect, it, vi } from "vitest";
import mockGetUserWithAccount from "../provider/mock/mock-get-user-with-account";
import { getUserShouldUsePoint } from "./get-user-should-use-point";

describe("getUserShouldUsePoint", async () => {
  const testUserWithAccount = await generateTestUserWithAccount();

  afterAll(async () => {
    vi.resetAllMocks();
  });

  it("ユーザーが存在しない場合、デフォルト値(true)を返すこと", async () => {
    mockGetUserWithAccount({
      ...testUserWithAccount,
      userAccount: null,
    });

    const result = await getUserShouldUsePoint();
    expect(result).toBe(true);
  });

  it("ユーザーの設定が USE の場合、true を返すこと", async () => {
    mockGetUserWithAccount({
      ...testUserWithAccount,
      userAccount: {
        ...testUserWithAccount.userAccount!,
        pointUsagePreference: PointUsagePreferenceEnum.USE,
      },
    });

    const result = await getUserShouldUsePoint();
    expect(result).toBe(true);
  });

  it("ユーザーの設定が SAVE の場合、false を返すこと", async () => {
    mockGetUserWithAccount({
      ...testUserWithAccount,
      userAccount: {
        ...testUserWithAccount.userAccount!,
        pointUsagePreference: PointUsagePreferenceEnum.SAVE,
      },
    });

    const result = await getUserShouldUsePoint();
    expect(result).toBe(false);
  });
});
