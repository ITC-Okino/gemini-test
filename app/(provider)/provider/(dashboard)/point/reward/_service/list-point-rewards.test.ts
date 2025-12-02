import { getId } from "@/core/lib/utils/id";
import {
  PointRewardCategoryEnum,
  PointRewardDisplayStatusEnum,
} from "@/db/schema/point.enum";
import { ActiveStatusEnum } from "@/db/schema/user.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestPointReward } from "@/tests/generators/generate-test-point-reward";
import { generateTestProviderDivision } from "@/tests/generators/generate-test-provider-division";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { listPointRewards } from "./list-point-rewards";

describe("listPointRewards", { sequential: true }, async () => {
  afterAll(() => {
    vi.resetAllMocks();
  });

  // 加盟店を作成
  const merchant = await generateTestMerchant({});

  // 加盟店の店舗を作成
  const merchantStore = await generateTestMerchantStore({
    merchantId: merchant.id,
  });

  // 部門を作成
  const providerDivision = await generateTestProviderDivision({});

  it("正常にポイント交換商品一覧が取得できる", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    const reward = await generateTestPointReward({
      name: `テスト商品${getId()}`,
      category: PointRewardCategoryEnum.COUPON,
      requiredPoint: 100,
      rewardEndAt: new Date("2024-12-31"),
      limitCount: 1000,
      status: ActiveStatusEnum.ACTIVE,
      image: "test.jpg",
      description: "テスト商品です",
      merchantId: merchant.id,
      merchantStoreId: merchantStore.id,
      providerDivisionId: providerDivision.id,
    });

    const result = await listPointRewards({
      filter: {
        search: reward.name,
      },
    });

    expect(result.pointRewards.length).toBeGreaterThan(0);
    expect(result.count).toBeGreaterThan(0);
    expect(result.pointRewards[0]).toMatchObject({
      name: reward.name,
      providerDivision: {
        name: providerDivision.name,
      },
      category: PointRewardCategoryEnum.COUPON,
      merchantName: merchant.name,
      merchantStoreName: merchantStore.name,
      limitCount: reward.limitCount,
      rewardEndAt: reward.rewardEndAt,
      status: PointRewardDisplayStatusEnum.EXPIRED, // 期限切れ
      exchangeCount: 0,
    });
  });
});
