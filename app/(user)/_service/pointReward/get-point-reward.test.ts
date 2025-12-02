import mockCheckUserWithAccount from "@/app/(user)/_service/provider/mock/mock-check-user-with-account";
import { ActiveStatusEnum } from "@/db/enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestPointReward } from "@/tests/generators/generate-test-point-reward";
import { generateTestProviderDivision } from "@/tests/generators/generate-test-provider-division";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { afterAll, describe, expect, it, vi } from "vitest";
import { getPointReward } from "./get-point-reward";

describe("getPointReward", async () => {
  // テスト用の利用者アカウントを作成
  const testUserWithAccount = await generateTestUserWithAccount();

  // テスト用の加盟店を作成
  const testMerchant = await generateTestMerchant();

  // テスト用の部門を作成
  const testProviderDivision = await generateTestProviderDivision();

  // テスト用のポイント交換商品を作成
  const testPointReward = await generateTestPointReward({
    category: "COUPON",
    status: ActiveStatusEnum.ACTIVE,
    merchantId: testMerchant.id,
    providerDivisionId: testProviderDivision.id,
  });

  afterAll(() => {
    vi.clearAllMocks();
  });

  it("ポイント交換商品の詳細情報を正常に取得できること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    const result = await getPointReward(testPointReward.id);

    expect(result).toMatchObject({
      id: testPointReward.id,
      name: testPointReward.name,
      description: testPointReward.description,
      notice: testPointReward.notice,
      image: testPointReward.image,
      requiredPoint: testPointReward.requiredPoint,
      category: testPointReward.category,
      validUntil: testPointReward.validUntil,
      limitCount: testPointReward.limitCount,
      endAt: testPointReward.rewardEndAt,
      merchantId: testPointReward.merchantId,
      createdByMerchantId: testPointReward.createdByMerchantId,
      providerDivision: {
        name: testProviderDivision.name,
      },
      merchant: {
        name: testMerchant.name,
      },
    });
  });

  it("ポイント交換商品の詳細情報を正常に取得できること（加盟店作成の場合）", async () => {
    const testPointRewardByMerchant = await generateTestPointReward({
      category: "COUPON",
      status: ActiveStatusEnum.ACTIVE,
      merchantId: testMerchant.id,
      providerDivisionId: testProviderDivision.id,
      createdByMerchantId: testMerchant.id,
    });

    const result = await getPointReward(testPointRewardByMerchant.id);

    expect(result).toMatchObject({
      id: testPointRewardByMerchant.id,
      name: testPointRewardByMerchant.name,
      description: testPointRewardByMerchant.description,
      notice: testPointRewardByMerchant.notice,
      image: testPointRewardByMerchant.image,
      requiredPoint: testPointRewardByMerchant.requiredPoint,
      category: testPointRewardByMerchant.category,
      validUntil: testPointRewardByMerchant.validUntil,
      limitCount: testPointRewardByMerchant.limitCount,
      endAt: testPointRewardByMerchant.rewardEndAt,
      merchantId: testPointRewardByMerchant.merchantId,
      createdByMerchantId: testPointRewardByMerchant.createdByMerchantId,
      providerDivision: {
        name: testProviderDivision.name,
      },
      merchant: {
        name: testMerchant.name,
      },
    });
  });

  it("ポイント交換商品が存在しない場合、エラーがスローされること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    await expect(getPointReward("non-existent-reward-id")).rejects.toThrow(
      "ポイント交換商品が存在しません。",
    );
  });

  it("非公開のポイント交換商品の場合、エラーがスローされること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // 非公開のポイント交換商品を作成
    const inactiveReward = await generateTestPointReward({
      category: "COUPON",
      status: ActiveStatusEnum.INACTIVE,
      merchantId: testMerchant.id,
    });

    await expect(getPointReward(inactiveReward.id)).rejects.toThrow(
      "ポイント交換商品が存在しません。",
    );
  });
});
