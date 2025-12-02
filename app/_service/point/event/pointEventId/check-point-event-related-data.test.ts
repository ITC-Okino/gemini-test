import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestPayment } from "@/tests/generators/generate-test-payment";
import { generateTestPointCategory } from "@/tests/generators/generate-test-point-category";
import { generateTestPointEvent } from "@/tests/generators/generate-test-point-event";
import { generateTestPointEventLocation } from "@/tests/generators/generate-test-point-event-location";
import { generateTestUserWithMerchantStore } from "@/tests/generators/generate-test-user-with-merchant-store";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { checkPointEventRelatedData } from "./check-point-event-related-data";

describe("checkPointEventRelatedData", async () => {
  // テスト用のポイントイベントカテゴリー
  const testPointCategory = await generateTestPointCategory();

  // テスト用のポイントイベント
  const testPointEvent = await generateTestPointEvent({
    pointCategoryId: testPointCategory.id,
    rewardPoint: 100,
    limitPoint: 100,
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

    const result = await checkPointEventRelatedData({
      pointEventId: testPointEvent.id,
    });

    expect(result).toEqual({
      hasRelatedData: false,
    });
  });

  it("ポイント獲得実績（payments）が存在する場合、hasRelatedDataがtrueを返すこと", async () => {
    mockCheckCurrentUser(testUserWithProviderAdmin);

    await generateTestPayment({
      pointEventId: testPointEvent.id,
      type: "POINT_EVENT",
    });

    const result = await checkPointEventRelatedData({
      pointEventId: testPointEvent.id,
    });
    expect(result).toEqual({
      hasRelatedData: true,
    });
  });

  it("ポイントイベント位置情報（pointEventLocations）が存在する場合、hasRelatedDataがtrueを返すこと", async () => {
    mockCheckCurrentUser(testUserWithProviderAdmin);

    await generateTestPointEventLocation({
      pointEventId: testPointEvent.id,
    });

    const result = await checkPointEventRelatedData({
      pointEventId: testPointEvent.id,
    });
    expect(result).toEqual({
      hasRelatedData: true,
    });
  });

  it("下位権限のユーザーがアクセスした場合、エラーがスローされること", async () => {
    // 下位権限チェック用のテスト加盟店
    const testMerchant = await generateTestMerchant();

    // 下位権限チェック用のテスト店舗・店舗管理者
    const testLowerMerchantStore = await generateTestMerchantStore({
      merchantId: testMerchant.id,
    });

    // 下位権限チェック用のテスト店舗管理者
    const testLowerUserWithMerchantStore =
      await generateTestUserWithMerchantStore({
        merchantStoreId: testLowerMerchantStore.id,
      });
    mockCheckCurrentUser(testLowerUserWithMerchantStore);

    // ポイントイベントの関連データが存在するかチェック
    await expect(
      checkPointEventRelatedData({
        pointEventId: testPointEvent.id,
      }),
    ).rejects.toThrow();
  });
});
