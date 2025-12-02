import mockCheckUserWithAccount from "@/app/(user)/_service/provider/mock/mock-check-user-with-account";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestPayment } from "@/tests/generators/generate-test-payment";
import { generateTestPointReward } from "@/tests/generators/generate-test-point-reward";
import { generateTestPointRewardDonation } from "@/tests/generators/generate-test-point-reward-donation";
import { generateTestPointRewardShipment } from "@/tests/generators/generate-test-point-reward-shipment";
import { generateTestPointRewardUsage } from "@/tests/generators/generate-test-point-reward-usage";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { afterAll, describe, expect, it, vi } from "vitest";
import { checkExceededMaxCount } from "./check-exceeded-max-count";

describe("checkExceededMaxCount", async () => {
  // テスト用の利用者アカウントを作成
  const testUserWithAccount = await generateTestUserWithAccount();

  const testMerchant = await generateTestMerchant();

  afterAll(() => {
    vi.clearAllMocks();
  });

  it("交換数が上限に達していない場合、exceededがfalseで返却されること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // テスト用のポイント特典を作成
    const testPointReward = await generateTestPointReward({
      category: "COUPON",
      limitCount: 5,
      merchantId: testMerchant.id,
    });

    // ポイント特典を1回交換
    const usage = await generateTestPointRewardUsage({
      pointRewardId: testPointReward.id,
    });

    // payments レコードを生成
    await generateTestPayment({
      type: "USE",
      userAccountId: testUserWithAccount.userAccount.id,
      pointRewardId: testPointReward.id,
      pointRewardUsageId: usage.id,
    });

    const result = await checkExceededMaxCount(testPointReward.id);

    expect(result).toEqual({
      exceeded: false,
      limitCount: 5,
      count: 1,
    });
  });

  it("交換数が上限に達している場合、exceededがtrueで返却されること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // テスト用のポイント特典を作成
    const testPointReward = await generateTestPointReward({
      category: "EXPERIENCE",
      limitCount: 3,
      merchantId: testMerchant.id,
    });

    // ポイント特典を3回交換
    const usage1 = await generateTestPointRewardUsage({
      pointRewardId: testPointReward.id,
    });
    const usage2 = await generateTestPointRewardUsage({
      pointRewardId: testPointReward.id,
    });
    const usage3 = await generateTestPointRewardUsage({
      pointRewardId: testPointReward.id,
    });

    // payments レコードを生成
    await generateTestPayment({
      type: "USE",
      userAccountId: testUserWithAccount.userAccount.id,
      pointRewardId: testPointReward.id,
      pointRewardUsageId: usage1.id,
    });
    await generateTestPayment({
      type: "USE",
      userAccountId: testUserWithAccount.userAccount.id,
      pointRewardId: testPointReward.id,
      pointRewardUsageId: usage2.id,
    });
    await generateTestPayment({
      type: "USE",
      userAccountId: testUserWithAccount.userAccount.id,
      pointRewardId: testPointReward.id,
      pointRewardUsageId: usage3.id,
    });

    const result = await checkExceededMaxCount(testPointReward.id);

    expect(result).toEqual({
      exceeded: true,
      limitCount: 3,
      count: 3,
    });
  });

  it("寄付の交換数がカウントされること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // テスト用のポイント特典を作成
    const testPointReward = await generateTestPointReward({
      category: "DONATION",
      limitCount: 5,
    });

    // 寄付を2回分登録
    const donation = await generateTestPointRewardDonation({
      pointRewardId: testPointReward.id,
      count: 2,
    });

    // payments レコードを生成
    await generateTestPayment({
      type: "USE",
      userAccountId: testUserWithAccount.userAccount.id,
      pointRewardId: testPointReward.id,
      pointRewardDonationId: donation.id,
    });

    const result = await checkExceededMaxCount(testPointReward.id);

    expect(result).toEqual({
      exceeded: false,
      limitCount: 5,
      count: 2,
    });
  });

  it("商品の交換数がカウントされること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // テスト用のポイント特典を作成
    const testPointReward = await generateTestPointReward({
      category: "PRODUCT",
      limitCount: 5,
    });

    // 商品発送を2回分登録
    const shipment = await generateTestPointRewardShipment({
      pointRewardId: testPointReward.id,
      count: 2,
    });

    // payments レコードを生成
    await generateTestPayment({
      type: "USE",
      userAccountId: testUserWithAccount.userAccount.id,
      pointRewardId: testPointReward.id,
      pointRewardShipmentId: shipment.id,
    });

    const result = await checkExceededMaxCount(testPointReward.id);

    expect(result).toEqual({
      exceeded: false,
      limitCount: 5,
      count: 2,
    });
  });

  it("未ログインの場合、エラーがスローされること", async () => {
    mockCheckUserWithAccount(null);

    await expect(checkExceededMaxCount("invalid-id")).rejects.toThrow();
  });
});
