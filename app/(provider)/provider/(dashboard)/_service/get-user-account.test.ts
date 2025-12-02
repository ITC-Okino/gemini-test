import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { getUserAccount } from "./get-user-account";

describe("getUserAccount", async () => {
  const testUserWithProviderMember = await generateTestUserWithProvider({
    role: "MEMBER",
  });

  const testUserWithAccount = await generateTestUserWithAccount();
  const testUserAccount = testUserWithAccount.userAccount;

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("指定されたIDの利用者アカウント情報を正常に取得できること", async () => {
    await mockCheckCurrentUser(testUserWithProviderMember);

    const result = await getUserAccount({
      userAccountId: testUserAccount.id,
    });

    expect(result).toMatchObject({
      id: testUserAccount.id,
      name: testUserAccount.name,
      kana: testUserAccount.kana,
      zip: testUserAccount.zip,
      prefecture: testUserAccount.prefecture,
      city: testUserAccount.city,
      address1: testUserAccount.address1,
      tel: testUserAccount.tel,
      gender: testUserAccount.gender,
      dateOfBirth: testUserAccount.dateOfBirth,
      user: {
        id: testUserWithAccount.id,
        email: testUserWithAccount.email,
      },
    });
  });

  it("存在しない利用者アカウントIDの場合、エラーがスローされること", async () => {
    await mockCheckCurrentUser(testUserWithProviderMember);

    const nonExistentId = "non-existent-id";
    await expect(
      getUserAccount({
        userAccountId: nonExistentId,
      }),
    ).rejects.toThrow();
  });
});
