import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { getMerchantStoreOptions } from "./get-merchant-store-options";

describe("getMerchantStores", async () => {
  // テスト用の加盟店
  const testMerchant = await generateTestMerchant();

  // テスト用の加盟店管理者
  const testUserWithMerchantAdmin = await generateTestUserWithMerchant({
    merchantId: testMerchant.id,
  });

  // テスト用の店舗
  const testMerchantStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("店舗一覧を正常に取得できること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const result = await getMerchantStoreOptions(testMerchant.id);
    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: testMerchantStore.id,
          name: expect.any(String),
        }),
      ]),
    );
  });

  // 下位権限チェック用のテスト利用者ユーザー
  const testLowerUserWithAccount = await generateTestUserWithAccount();
  it("下位権限のユーザーがアクセスした場合、エラーがスローされること", async () => {
    mockCheckCurrentUser(testLowerUserWithAccount);

    await expect(getMerchantStoreOptions(testMerchant.id)).rejects.toThrow();
  });

  it("異なる加盟店IDで取得した場合、ForbiddenErrorがスローされること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    await expect(
      getMerchantStoreOptions("different-merchant-id"),
    ).rejects.toThrow();
  });
});
