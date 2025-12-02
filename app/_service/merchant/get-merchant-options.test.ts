import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import getMerchantOptions from "./get-merchant-options";

describe("getMerchantOptions", async () => {
  // テスト用の加盟店
  const testMerchant = await generateTestMerchant();

  // テスト用の自治体管理者
  const testProviderAdmin = await generateTestUserWithProvider({
    role: "ADMIN",
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("加盟店一覧を正常に取得できること", async () => {
    mockCheckCurrentUser(testProviderAdmin);

    const result = await getMerchantOptions();
    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: testMerchant.id,
          name: expect.any(String),
        }),
      ]),
    );
  });

  // 下位権限チェック用のテスト利用者ユーザー
  const testLowerUserWithAccount = await generateTestUserWithAccount();
  it("下位権限のユーザーがアクセスした場合、エラーがスローされること", async () => {
    mockCheckCurrentUser(testLowerUserWithAccount);

    await expect(getMerchantOptions()).rejects.toThrow();
  });
});
