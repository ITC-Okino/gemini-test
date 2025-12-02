import { getId } from "@/core/lib/utils/id";
import { db, pointRewards } from "@/db";
import { PointRewardCategoryEnum } from "@/db/schema/point.enum";
import { ActiveStatusEnum } from "@/db/schema/user.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestProviderDivision } from "@/tests/generators/generate-test-provider-division";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { getPointReward } from "./get-point-reward";

describe("getPointReward", { sequential: true }, async () => {
  afterAll(() => {
    vi.resetAllMocks();
  });

  // 加盟店データを生成
  const testMerchant = await generateTestMerchant();

  // 店舗データを生成
  const testMerchantStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
  });

  // 部門データを生成
  const testProviderDivision = await generateTestProviderDivision();

  it("正常にポイント交換商品が取得できる", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    const testName = `テスト商品${getId()}`;
    const [testData] = await db
      .insert(pointRewards)
      .values({
        name: testName,
        category: PointRewardCategoryEnum.PRODUCT,
        requiredPoint: 100,
        rewardEndAt: new Date("2024-12-31"),
        limitCount: 1000,
        status: ActiveStatusEnum.ACTIVE,
        image: "test.jpg",
        description: "テスト商品です",
        merchantId: testMerchant.id,
        merchantStoreId: testMerchantStore.id,
        providerDivisionId: testProviderDivision.id,
      })
      .returning();

    const result = await getPointReward(testData.id);

    expect(result).toMatchObject({
      id: testData.id,
      name: testName,
      category: PointRewardCategoryEnum.PRODUCT,
      requiredPoint: 100,
      rejectionReason: testData.rejectionReason,
      merchantId: testMerchant.id,
      merchant: {
        id: testMerchant.id,
        name: testMerchant.name,
        status: testMerchant.status,
      },
      merchantStore: {
        id: testMerchantStore.id,
        name: testMerchantStore.name,
      },
      providerDivision: {
        id: testProviderDivision.id,
        name: testProviderDivision.name,
      },
    });
  });
});
