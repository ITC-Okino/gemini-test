import { DateTime } from "@/core/lib/date";
import {
  PaymentStatusEnum,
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
import { listPointRewardUsageHistories } from "./list-merchant-point-reward-usage-histories";

describe("listPointRewardUsageHistories", async () => {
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
    usedAt: DateTime.now().toJSDate(),
  });

  // テスト用の取引
  const testPayment = await generateTestPaymentWithTransactions({
    type: PaymentTypeEnum.POINT_REWARD,
    price: 1000,
    transactionLength: 1,
    userAccountId: testUserWithAccount.userAccount.id,
    merchantId: testMerchant.id,
    merchantStoreId: testStore.id,
    pointRewardId: testPointReward.id,
    pointRewardUsageId: testPointRewardUsage.id,
    status: PaymentStatusEnum.SUCCESS,
    transactions: () => ({
      type: PaymentTransactionTypeEnum.VALUE,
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

  it("ポイント交換商品利用履歴一覧を正常に取得できること", async () => {
    mockCheckCurrentUser(testUserWithMerchant);

    const result = await listPointRewardUsageHistories({
      merchantId: testMerchant.id,
    });

    expect(result.count).toBe(1);
    expect(result.usages[0]).toMatchObject({
      id: testPayment.id,
      paymentOrderId: testPayment.paymentOrderId,
      name: testPointReward.name,
      requiredPoint: testPointReward.requiredPoint,
      pointRewardUsage: {
        usedAt: testPointRewardUsage.usedAt,
        merchantStoreName: testPointRewardUsage.merchantStoreName,
      },
    });
  });

  it("検索フィルターで絞り込みができること", async () => {
    mockCheckCurrentUser(testUserWithMerchant);

    // 商品名で検索
    const resultByName = await listPointRewardUsageHistories({
      merchantId: testMerchant.id,
      filter: {
        search: "テスト特典",
      },
    });

    expect(resultByName.count).toBe(1);

    // 申し込み番号で検索
    const resultByOrderId = await listPointRewardUsageHistories({
      merchantId: testMerchant.id,
      filter: {
        search: testPayment.paymentOrderId ?? "",
      },
    });

    expect(resultByOrderId.count).toBe(1);

    // 該当しない検索ワード
    const resultNoMatch = await listPointRewardUsageHistories({
      merchantId: testMerchant.id,
      filter: {
        search: "存在しない商品",
      },
    });

    expect(resultNoMatch.count).toBe(0);
  });

  it("期間フィルターで絞り込みができること", async () => {
    mockCheckCurrentUser(testUserWithMerchant);

    const now = DateTime.now();
    const yesterday = now.minus({ days: 1 }).startOf("day");
    const tomorrow = now.plus({ days: 1 }).endOf("day");

    // 期間内の検索
    const resultInRange = await listPointRewardUsageHistories({
      merchantId: testMerchant.id,
      filter: {
        from: yesterday.toJSDate(),
        to: tomorrow.toJSDate(),
      },
    });

    expect(resultInRange.count).toBe(1);

    // 期間外の検索
    const resultOutOfRange = await listPointRewardUsageHistories({
      merchantId: testMerchant.id,
      filter: {
        from: tomorrow.toJSDate(),
        to: tomorrow.plus({ days: 1 }).endOf("day").toJSDate(),
      },
    });

    expect(resultOutOfRange.count).toBe(0);
  });

  it("ユーザーが加盟店管理者でない場合、エラーがスローされること", async () => {
    mockCheckCurrentUser(testUserWithAccount);

    await expect(
      listPointRewardUsageHistories({
        merchantId: testMerchant.id,
      }),
    ).rejects.toThrow();
  });
});
