import { generateTestUserWithAccountAndCard } from "@/app/(user)/_test/generate-test-user-with-account-and-card";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { getUserAccountCardWithBalance } from "./get-user-account-card-with-balance";

describe("getUserAccountCardWithBalance", async () => {
  // カード情報付き利用者テストアカウントを作成
  let testUserAccount: Awaited<
    ReturnType<typeof generateTestUserWithAccountAndCard>
  >;
  const adminUser = await generateTestUserWithProvider({
    role: "ADMIN",
  });

  beforeAll(async () => {
    testUserAccount = await generateTestUserWithAccountAndCard();
  });

  afterAll(() => {
    vi.resetAllMocks();
  });

  it("カード情報と残高を正常に取得できること", async () => {
    const result = await getUserAccountCardWithBalance({
      userAccountId: testUserAccount.userAccount.id,
      user: adminUser,
    });
    expect(result.cardNo).toBeTypeOf("string");
    expect(result.pinCode).toBeTypeOf("string");
    expect(result.balance.result.valueBalance).toBeTypeOf("number");
  });

  it("存在しないユーザーアカウントIDの場合、エラーがスローされること", async () => {
    await expect(
      getUserAccountCardWithBalance({
        userAccountId: "non-existent-id",
        user: adminUser,
      }),
    ).rejects.toThrow("カード情報が存在しません。");
  });
});
