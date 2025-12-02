import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantCoupon } from "@/tests/generators/generate-test-merchant-coupon";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestPayment } from "@/tests/generators/generate-test-payment";
import { generateTestPointCategory } from "@/tests/generators/generate-test-point-category";
import { generateTestPointEvent } from "@/tests/generators/generate-test-point-event";
import { generateTestPointReward } from "@/tests/generators/generate-test-point-reward";
import { generateTestUserWithMerchantStore } from "@/tests/generators/generate-test-user-with-merchant-store";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { checkMerchantStoreRelatedData } from "./check-merchant-store-related-data";

describe("checkMerchantStoreRelatedData", async () => {
  // テスト用の加盟店
  const testMerchant = await generateTestMerchant();
  // テスト用の店舗
  const testStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
  });
  // テスト用の自治体管理者
  const testUserWithProviderAdmin = await generateTestUserWithProvider({
    role: "ADMIN",
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("関連データが存在しない場合、hasRelatedDataがfalseを返すこと", async () => {
    mockCheckCurrentUser(testUserWithProviderAdmin);

    const result = await checkMerchantStoreRelatedData({
      merchantId: testMerchant.id,
      storeId: testStore.id,
    });

    expect(result).toEqual({
      hasRelatedData: false,
    });
  });

  it("支払い情報が存在する場合、hasRelatedDataがtrueを返すこと", async () => {
    mockCheckCurrentUser(testUserWithProviderAdmin);

    await generateTestPayment({
      merchantId: testMerchant.id,
      merchantStoreId: testStore.id,
      type: "USE",
    });

    const result = await checkMerchantStoreRelatedData({
      merchantId: testMerchant.id,
      storeId: testStore.id,
    });
    expect(result).toEqual({
      hasRelatedData: true,
    });
  });

  it("クーポンが存在する場合、hasRelatedDataがtrueを返すこと", async () => {
    mockCheckCurrentUser(testUserWithProviderAdmin);

    await generateTestMerchantCoupon({
      merchantId: testMerchant.id,
      merchantStoreId: testStore.id,
    });

    const result = await checkMerchantStoreRelatedData({
      merchantId: testMerchant.id,
      storeId: testStore.id,
    });
    expect(result).toEqual({
      hasRelatedData: true,
    });
  });

  it("ポイント交換商品が存在する場合、hasRelatedDataがtrueを返すこと", async () => {
    mockCheckCurrentUser(testUserWithProviderAdmin);

    await generateTestPointReward({
      merchantId: testMerchant.id,
      merchantStoreId: testStore.id,
      category: "COUPON",
    });

    const result = await checkMerchantStoreRelatedData({
      merchantId: testMerchant.id,
      storeId: testStore.id,
    });
    expect(result).toEqual({
      hasRelatedData: true,
    });
  });

  it("ポイントイベントが存在する場合、hasRelatedDataがtrueを返すこと", async () => {
    mockCheckCurrentUser(testUserWithProviderAdmin);

    const testPointCategory = await generateTestPointCategory();

    await generateTestPointEvent({
      merchantId: testMerchant.id,
      merchantStoreIds: [testStore.id],
      pointCategoryId: testPointCategory.id,
      rewardPoint: 100,
      limitPoint: 100,
    });

    const result = await checkMerchantStoreRelatedData({
      merchantId: testMerchant.id,
      storeId: testStore.id,
    });

    expect(result).toEqual({
      hasRelatedData: true,
    });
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
      checkMerchantStoreRelatedData({
        merchantId: testMerchant.id,
        storeId: testStore.id,
      }),
    ).rejects.toThrow();
  });
});
