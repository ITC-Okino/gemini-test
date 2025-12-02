import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestPointReward } from "@/tests/generators/generate-test-point-reward";
import { generateTestUserWithMerchantStore } from "@/tests/generators/generate-test-user-with-merchant-store";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { checkActivePointReward } from "./check-active-point-reward";

describe("checkActivePointReward", async () => {
  // テスト用の加盟店
  const testMerchant = await generateTestMerchant();

  // テスト用の自治体管理者
  const testUserWithProviderAdmin = await generateTestUserWithProvider({
    role: "ADMIN",
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("有効なポイント交換商品が存在しない場合、hasActivePointRewardがfalseを返すこと", async () => {
    mockCheckCurrentUser(testUserWithProviderAdmin);

    // 非公開のポイント交換商品を生成
    await generateTestPointReward({
      merchantId: testMerchant.id,
      status: "INACTIVE",
      category: "EXPERIENCE",
    });

    const result = await checkActivePointReward({
      merchantId: testMerchant.id,
    });

    expect(result).toEqual({
      hasActivePointReward: false,
    });
  });

  it("有効なポイント交換商品が存在する場合、hasActivePointRewardがtrueを返すこと", async () => {
    mockCheckCurrentUser(testUserWithProviderAdmin);

    // 公開中のポイント交換商品を生成
    await generateTestPointReward({
      merchantId: testMerchant.id,
      status: "ACTIVE",
      category: "EXPERIENCE",
    });

    const result = await checkActivePointReward({
      merchantId: testMerchant.id,
    });
    expect(result).toEqual({
      hasActivePointReward: true,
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
      checkActivePointReward({
        merchantId: testMerchant.id,
      }),
    ).rejects.toThrow();
  });
});
