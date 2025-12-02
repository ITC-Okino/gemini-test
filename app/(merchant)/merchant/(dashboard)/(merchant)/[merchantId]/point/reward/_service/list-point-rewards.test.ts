import { getId } from "@/core/lib/utils/id";
import { PointRewardCategoryEnum } from "@/db/schema/point.enum";
import { ActiveStatusEnum } from "@/db/schema/user.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestPointReward } from "@/tests/generators/generate-test-point-reward";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { listPointRewards } from "./list-point-rewards";

describe("listPointRewards", { sequential: true }, () => {
  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常にポイント交換商品一覧が取得できる", async () => {
    // テスト用の加盟店を作成
    const testMerchant = await generateTestMerchant();

    // テスト用の加盟店が紐づいたユーザーを作成
    const testUserWithMerchantAdmin = await generateTestUserWithMerchant({
      merchantId: testMerchant.id,
    });

    mockCheckCurrentUser(testUserWithMerchantAdmin);
    const testName = `テスト商品${getId()}`;
    await generateTestPointReward({
      name: testName,
      category: PointRewardCategoryEnum.COUPON,
      requiredPoint: 100,
      rewardEndAt: new Date("2024-12-31"),
      limitCount: 1000,
      status: ActiveStatusEnum.ACTIVE,
      image: "test.jpg",
      description: "テスト商品です",
      merchantId: testMerchant.id,
    });

    const result = await listPointRewards({
      merchantId: testMerchant.id,
      filter: {
        search: testName,
      },
    });

    expect(result.pointRewards.length).toBeGreaterThan(0);
    expect(result.count).toBeGreaterThan(0);
    expect(result.pointRewards[0]).toMatchObject({
      name: testName,
      category: PointRewardCategoryEnum.COUPON,
    });
    expect(result.pointRewards[0].merchantName).toBe(testMerchant.name);
  });
});
