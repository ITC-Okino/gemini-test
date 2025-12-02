import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithMerchantStore } from "@/tests/generators/generate-test-user-with-merchant-store";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { getMerchant } from "./get-merchant";

describe("getMerchant", async () => {
  // テスト用の加盟店
  const testMerchant = await generateTestMerchant();

  // テスト用の加盟店管理者
  const testUserWithMerchantAdmin = await generateTestUserWithMerchant({
    merchantId: testMerchant.id,
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("指定されたIDの加盟店を正常に取得できること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const result = await getMerchant({
      merchantId: testMerchant.id,
    });
    expect(result).toMatchObject({
      id: testMerchant.id,
      customId: testMerchant.customId,
      name: testMerchant.name,
      representative: testMerchant.representative,
      representativeKana: testMerchant.representativeKana,
      tel: testMerchant.tel,
      address: {
        zip: testMerchant.zip,
        prefecture: testMerchant.prefecture,
        city: testMerchant.city,
        address1: testMerchant.address1,
      },
      bankAccount: {
        bankCode: testMerchant.bankAccount.bankCode,
        branchCode: testMerchant.bankAccount.branchCode,
        accountType: testMerchant.bankAccount.accountType,
        accountNumber: testMerchant.bankAccount.accountNumber,
        accountName: testMerchant.bankAccount.accountName,
      },
      status: null, // ログインユーザーは加盟店のため、ステータスは取得できない
    });
  });

  it("存在しない加盟店IDの場合、エラーがスローされること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    await expect(
      getMerchant({
        merchantId: "non-existent",
      }),
    ).rejects.toThrow();
  });

  it("下位権限のユーザーがアクセスした場合、エラーがスローされること", async () => {
    // 下位権限チェック用のテスト店舗・店舗管理者
    const testLowerMerchantStore = await generateTestMerchantStore({
      merchantId: testMerchant.id,
    });
    const testLowerUserWithMerchantStore =
      await generateTestUserWithMerchantStore({
        merchantStoreId: testLowerMerchantStore.id,
      });

    mockCheckCurrentUser(testLowerUserWithMerchantStore);

    await expect(
      getMerchant({
        merchantId: testMerchant.id,
      }),
    ).rejects.toThrow();
  });
});
