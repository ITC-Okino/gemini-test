import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantCoupon } from "@/tests/generators/generate-test-merchant-coupon";
import { generateTestMerchantMember } from "@/tests/generators/generate-test-merchant-member";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestPayment } from "@/tests/generators/generate-test-payment";
import { generateTestPointReward } from "@/tests/generators/generate-test-point-reward";
import { generateTestUserWithMerchantStore } from "@/tests/generators/generate-test-user-with-merchant-store";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { checkMerchantRelatedData } from "./check-merchant-related-data";

describe("checkMerchantRelatedData", async () => {
  // テスト用の加盟店
  const testMerchant = await generateTestMerchant();

  // テスト用の自治体管理者
  const testUserWithProviderAdmin = await generateTestUserWithProvider({
    role: "ADMIN",
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("関連データが存在しない場合、hasRelatedDataがfalseを返すこと", async () => {
    mockCheckCurrentUser(testUserWithProviderAdmin);

    const result = await checkMerchantRelatedData({
      merchantId: testMerchant.id,
    });

    expect(result).toEqual({
      hasRelatedData: false,
    });
  });

  it("加盟店メンバーデータが存在する場合、hasRelatedDataがtrueを返すこと", async () => {
    mockCheckCurrentUser(testUserWithProviderAdmin);

    await generateTestMerchantMember({
      merchantId: testMerchant.id,
    });

    const result = await checkMerchantRelatedData({
      merchantId: testMerchant.id,
    });
    expect(result).toEqual({
      hasRelatedData: true,
    });
  });

  it("店舗データが存在する場合、hasRelatedDataがtrueを返すこと", async () => {
    mockCheckCurrentUser(testUserWithProviderAdmin);

    await generateTestMerchantStore({
      merchantId: testMerchant.id,
    });

    const result = await checkMerchantRelatedData({
      merchantId: testMerchant.id,
    });
    expect(result).toEqual({
      hasRelatedData: true,
    });
  });

  it("支払い情報が存在する場合、hasRelatedDataがtrueを返すこと", async () => {
    mockCheckCurrentUser(testUserWithProviderAdmin);

    await generateTestPayment({
      merchantId: testMerchant.id,
      type: "USE",
    });

    const result = await checkMerchantRelatedData({
      merchantId: testMerchant.id,
    });
    expect(result).toEqual({
      hasRelatedData: true,
    });
  });

  it("クーポンが存在する場合、hasRelatedDataがtrueを返すこと", async () => {
    mockCheckCurrentUser(testUserWithProviderAdmin);

    await generateTestMerchantCoupon({
      merchantId: testMerchant.id,
    });

    const result = await checkMerchantRelatedData({
      merchantId: testMerchant.id,
    });
    expect(result).toEqual({
      hasRelatedData: true,
    });
  });

  it("ポイント交換商品が存在する場合、hasRelatedDataがtrueを返すこと", async () => {
    mockCheckCurrentUser(testUserWithProviderAdmin);

    // 公開中のポイント交換商品を生成
    await generateTestPointReward({
      merchantId: testMerchant.id,
      status: "ACTIVE",
      category: "EXPERIENCE",
    });

    const result = await checkMerchantRelatedData({
      merchantId: testMerchant.id,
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
      checkMerchantRelatedData({
        merchantId: testMerchant.id,
      }),
    ).rejects.toThrow();
  });
});
