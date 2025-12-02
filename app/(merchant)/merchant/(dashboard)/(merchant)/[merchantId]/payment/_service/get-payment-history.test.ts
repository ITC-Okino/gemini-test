import { DateTime } from "@/core/lib/date";
import {
  PaymentTransactionTypeEnum,
  PaymentTypeEnum,
} from "@/db/schema/payment.enum";
import { PointRewardCategoryEnum } from "@/db/schema/point.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestPaymentWithTransactions } from "@/tests/generators/generate-test-payment-with-transaction";
import { generateTestPointReward } from "@/tests/generators/generate-test-point-reward";
import { generateTestPointRewardUsage } from "@/tests/generators/generate-test-point-reward-usage";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { getPointRewardUsageHistory } from "./get-payment-history";

describe("getPointRewardUsageHistory", async () => {
  // テスト用の加盟店
  const testMerchant = await generateTestMerchant();
  const testUserWithMerchant = await generateTestUserWithMerchant({
    merchantId: testMerchant.id,
  });

  // テスト用の加盟店の店舗
  const testStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
  });

  const testUserWithAccount = await generateTestUserWithAccount();

  // テスト用のポイント交換商品
  const testPointReward = await generateTestPointReward({
    merchantId: testMerchant.id,
    category: PointRewardCategoryEnum.COUPON,
    requiredPoint: 1000,
  });

  // テスト用のポイント交換商品利用履歴
  const testPointRewardUsage = await generateTestPointRewardUsage({
    pointRewardId: testPointReward.id,
    merchantStoreName: testStore.name,
    name: testPointReward.name,
    used: true,
  });

  // テスト用の取引（交換）
  const testPayment = await generateTestPaymentWithTransactions({
    type: PaymentTypeEnum.POINT_REWARD,
    price: 1000,
    transactionLength: 1,
    userAccountId: testUserWithAccount.userAccount.id,
    merchantId: testMerchant.id,
    pointRewardId: testPointReward.id,
    pointRewardUsageId: testPointRewardUsage.id,
    transactions: () => ({
      type: PaymentTransactionTypeEnum.POINT,
      amountUsed: 1000,
      details: {
        merchantName: testMerchant.name,
        merchantStoreName: testStore.name,
        tranAt: DateTime.now().toJSDate(),
        tranNo: "TEST-TRAN-001",
      },
    }),
  });

  // テスト用の取引（利用）
  await generateTestPaymentWithTransactions({
    type: PaymentTypeEnum.POINT_REWARD_USE,
    price: 1000,
    transactionLength: 1,
    userAccountId: testUserWithAccount.userAccount.id,
    merchantId: testMerchant.id,
    merchantStoreId: testStore.id,
    pointRewardId: testPointReward.id,
    pointRewardUsageId: testPointRewardUsage.id,
    transactions: () => ({
      type: PaymentTransactionTypeEnum.POINT,
      amountUsed: 1000,
      details: {
        merchantName: testMerchant.name,
        merchantStoreName: testStore.name,
        tranAt: DateTime.now().toJSDate(),
        tranNo: "TEST-TRAN-001",
      },
    }),
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("ポイント交換商品利用履歴の詳細情報を正常に取得できること", async () => {
    mockCheckCurrentUser(testUserWithMerchant);

    const result = await getPointRewardUsageHistory({
      merchantId: testMerchant.id,
      paymentId: testPayment.id,
    });

    expect(result).toMatchObject({
      id: testPayment.id,
      paymentOrderId: testPayment.paymentOrderId,
      tranAt: expect.any(Date),
      merchantStoreName: testStore.name,
      name: testPointReward.name,
      requiredPoint: testPointReward.requiredPoint,
    });
  });

  it("存在しない取引IDの場合、エラーがスローされること", async () => {
    mockCheckCurrentUser(testUserWithMerchant);

    const result = getPointRewardUsageHistory({
      merchantId: testMerchant.id,
      paymentId: "non-existent-id",
    });

    await expect(result).rejects.toThrow();
  });

  it("ユーザーが加盟店管理者でない場合、エラーがスローされること", async () => {
    mockCheckCurrentUser(testUserWithAccount);

    await expect(
      getPointRewardUsageHistory({
        merchantId: testMerchant.id,
        paymentId: testPayment.id,
      }),
    ).rejects.toThrow();
  });
});
