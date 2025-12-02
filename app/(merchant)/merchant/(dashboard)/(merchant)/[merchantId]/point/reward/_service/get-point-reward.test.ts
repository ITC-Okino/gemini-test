import { PointRewardCategoryEnum } from "@/db/schema/point.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestPointReward } from "@/tests/generators/generate-test-point-reward";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { getPointReward } from "./get-point-reward";

describe("getPointReward", { sequential: true }, () => {
  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常にポイント交換商品が取得できる", async () => {
    // テスト用の加盟店を作成
    const testMerchant = await generateTestMerchant();

    // テスト用の加盟店が紐づいたユーザーを作成
    const testUserWithMerchantAdmin = await generateTestUserWithMerchant({
      merchantId: testMerchant.id,
    });
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const testReward = await generateTestPointReward({
      category: PointRewardCategoryEnum.COUPON,
      merchantId: testMerchant.id,
    });

    const result = await getPointReward(testReward.id, testMerchant.id);

    expect(result).toMatchObject({
      id: testReward.id,
      name: testReward.name,
      category: testReward.category,
      requiredPoint: testReward.requiredPoint,
      merchantId: testMerchant.id,
      rejectionReason: testReward.rejectionReason,
    });
  });
});
