import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { getMerchantStore } from "./get-merchant-store";

describe("getMerchantStore", async () => {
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

  it("店舗を正常に取得できること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const result = await getMerchantStore({
      merchantId: testMerchant.id,
      storeId: testMerchantStore.id,
    });
    expect(result).toMatchObject({
      id: testMerchantStore.id,
      merchantId: testMerchant.id,
      name: expect.any(String),
      status: expect.stringMatching(/^(ACTIVE|INACTIVE)$/),
      genre: expect.any(String),
      description: expect.any(String),
      address: {
        zip: expect.any(String),
        prefecture: expect.any(String),
        city: expect.any(String),
        address1: expect.any(String),
      },
      googleMapUrl: expect.any(String),
      mapPosition: {
        latitude: expect.any(Number),
        longitude: expect.any(Number),
      },
      access: expect.any(String),
      tel: expect.any(String),
      email: expect.any(String),
      terminalId: expect.any(String),
      url: expect.any(String),
      closedDay: expect.any(String),
      businessHours: expect.any(String),
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
    });
  });

  // 下位権限チェック用のテスト利用者ユーザー
  const testLowerUserWithAccount = await generateTestUserWithAccount();
  it("下位権限のユーザーがアクセスした場合、エラーがスローされること", async () => {
    mockCheckCurrentUser(testLowerUserWithAccount);

    await expect(
      getMerchantStore({
        merchantId: testMerchant.id,
        storeId: testMerchantStore.id,
      }),
    ).rejects.toThrow();
  });

  it("存在しない店舗IDで取得に失敗すること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    await expect(
      getMerchantStore({
        merchantId: testMerchant.id,
        storeId: "non-existent-id",
      }),
    ).rejects.toThrow();
  });

  it("異なる加盟店IDで取得に失敗すること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    await expect(
      getMerchantStore({
        merchantId: "different-merchant-id",
        storeId: testMerchantStore.id,
      }),
    ).rejects.toThrow();
  });
});
