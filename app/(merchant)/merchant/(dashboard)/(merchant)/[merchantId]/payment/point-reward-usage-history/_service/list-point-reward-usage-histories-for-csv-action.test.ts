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
import { listPointRewardUsageHistoriesForCsvAction } from "./list-point-reward-usage-histories-for-csv-action";

describe("listPointRewardUsageHistoriesForCsvAction", async () => {
  // テスト用の加盟店
  const testMerchant = await generateTestMerchant();
  const testMerchantAdmin = await generateTestUserWithMerchant({
    merchantId: testMerchant.id,
  });

  // 他の加盟店（権限チェック用）
  const otherMerchant = await generateTestMerchant();
  const otherMerchantAdmin = await generateTestUserWithMerchant({
    merchantId: otherMerchant.id,
  });

  // 一般ユーザー（権限チェック用）
  const testUserWithAccount = await generateTestUserWithAccount();

  // テスト用の加盟店の店舗
  const testStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
  });

  // テスト用のポイント交換商品（クーポン）
  const testCouponReward = await generateTestPointReward({
    merchantId: testMerchant.id,
    category: PointRewardCategoryEnum.COUPON,
    requiredPoint: 1000,
    name: "テストクーポン",
  });

  // テスト用のポイント交換商品（体験）
  const testExperienceReward = await generateTestPointReward({
    merchantId: testMerchant.id,
    category: PointRewardCategoryEnum.EXPERIENCE,
    requiredPoint: 2000,
    name: "テスト体験",
  });

  // テスト用のポイント交換商品利用履歴（利用済み）
  const testUsedCouponUsage = await generateTestPointRewardUsage({
    pointRewardId: testCouponReward.id,
    merchantStoreName: testStore.name,
    name: testCouponReward.name,
    used: true,
    usedAt: DateTime.fromObject({ year: 2024, month: 1, day: 5 })
      .startOf("day")
      .toJSDate(),
  });

  const testUsedExperienceUsage = await generateTestPointRewardUsage({
    pointRewardId: testExperienceReward.id,
    merchantStoreName: testStore.name,
    name: testExperienceReward.name,
    used: true,
    usedAt: DateTime.fromObject({ year: 2024, month: 1, day: 10 })
      .startOf("day")
      .toJSDate(),
  });

  // テスト用のポイント交換商品利用履歴（未利用 - 集計対象外）
  const testUnusedCouponUsage = await generateTestPointRewardUsage({
    pointRewardId: testCouponReward.id,
    merchantStoreName: testStore.name,
    name: testCouponReward.name,
    used: false,
    usedAt: undefined,
  });

  // テスト用の決済データ（成功 - クーポン利用済み）
  const testSuccessCouponPayment = await generateTestPaymentWithTransactions({
    type: PaymentTypeEnum.POINT_REWARD,
    price: testCouponReward.requiredPoint,
    transactionLength: 1,
    userAccountId: testUserWithAccount.userAccount.id,
    merchantId: testMerchant.id,
    merchantStoreId: testStore.id,
    pointRewardId: testCouponReward.id,
    pointRewardUsageId: testUsedCouponUsage.id,
    status: PaymentStatusEnum.SUCCESS,
    tranAt: DateTime.fromObject({ year: 2024, month: 1, day: 5 })
      .startOf("day")
      .toJSDate(),
    transactions: () => ({
      type: PaymentTransactionTypeEnum.VALUE,
      amountUsed: testCouponReward.requiredPoint,
      details: {
        merchantName: testMerchant.name,
        merchantStoreName: testStore.name,
        tranAt: DateTime.fromObject({ year: 2024, month: 1, day: 5 })
          .startOf("day")
          .toJSDate(),
        tranNo: "TEST-COUPON-001",
      },
    }),
  });

  // テスト用の決済データ（成功 - 体験利用済み）
  const testSuccessExperiencePayment =
    await generateTestPaymentWithTransactions({
      type: PaymentTypeEnum.POINT_REWARD,
      price: testExperienceReward.requiredPoint,
      transactionLength: 1,
      userAccountId: testUserWithAccount.userAccount.id,
      merchantId: testMerchant.id,
      merchantStoreId: testStore.id,
      pointRewardId: testExperienceReward.id,
      pointRewardUsageId: testUsedExperienceUsage.id,
      status: PaymentStatusEnum.SUCCESS,
      tranAt: DateTime.fromObject({ year: 2024, month: 1, day: 10 })
        .startOf("day")
        .toJSDate(),
      transactions: () => ({
        type: PaymentTransactionTypeEnum.VALUE,
        amountUsed: testExperienceReward.requiredPoint,
        details: {
          merchantName: testMerchant.name,
          merchantStoreName: testStore.name,
          tranAt: DateTime.fromObject({ year: 2024, month: 1, day: 10 })
            .startOf("day")
            .toJSDate(),
          tranNo: "TEST-EXPERIENCE-001",
        },
      }),
    });

  // テスト用の決済データ（失敗 - 集計対象外）
  const testFailedPayment = await generateTestPaymentWithTransactions({
    type: PaymentTypeEnum.POINT_REWARD,
    price: testCouponReward.requiredPoint,
    transactionLength: 1,
    userAccountId: testUserWithAccount.userAccount.id,
    merchantId: testMerchant.id,
    merchantStoreId: testStore.id,
    pointRewardId: testCouponReward.id,
    pointRewardUsageId: testUnusedCouponUsage.id,
    status: PaymentStatusEnum.FAILED,
    tranAt: DateTime.fromObject({ year: 2024, month: 1, day: 1 })
      .startOf("day")
      .toJSDate(),
    transactions: () => ({
      type: PaymentTransactionTypeEnum.VALUE,
      amountUsed: testCouponReward.requiredPoint,
      details: {
        merchantName: testMerchant.name,
        merchantStoreName: testStore.name,
        tranAt: DateTime.fromObject({ year: 2024, month: 1, day: 1 })
          .startOf("day")
          .toJSDate(),
        tranNo: "TEST-FAILED-001",
      },
    }),
  });

  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常にCSV用ポイント交換商品利用履歴データを取得できる", async () => {
    mockCheckCurrentUser(testMerchantAdmin);

    const result = await listPointRewardUsageHistoriesForCsvAction(
      testMerchant.id,
    );

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }

    expect(Array.isArray(result.data)).toBe(true);
    expect(result.data.length).toBe(2); // 成功した利用済みクーポンと体験

    // ポイント交換商品（クーポン）のデータの内容確認
    const couponData = result.data.find(
      (item) => item.id === testSuccessCouponPayment.id,
    );
    expect(couponData).toBeDefined();
    expect(couponData).toMatchObject({
      id: testSuccessCouponPayment.id,
      paymentOrderId: testSuccessCouponPayment.paymentOrderId,
      name: testCouponReward.name,
      requiredPoint: testCouponReward.requiredPoint,
      pointRewardUsage: {
        usedAt: testUsedCouponUsage.usedAt,
        merchantStoreName: testUsedCouponUsage.merchantStoreName,
      },
    });

    // ポイント交換商品（体験）のデータの内容確認
    const experienceData = result.data.find(
      (item) => item.id === testSuccessExperiencePayment.id,
    );
    expect(experienceData).toBeDefined();
    expect(experienceData).toMatchObject({
      id: testSuccessExperiencePayment.id,
      paymentOrderId: testSuccessExperiencePayment.paymentOrderId,
      name: testExperienceReward.name,
      requiredPoint: testExperienceReward.requiredPoint,
      pointRewardUsage: {
        usedAt: testUsedExperienceUsage.usedAt,
        merchantStoreName: testUsedExperienceUsage.merchantStoreName,
      },
    });

    // 全てのデータが利用済みであることを確認
    for (const item of result.data) {
      expect(item.pointRewardUsage.usedAt).not.toBeNull();
      expect(item.pointRewardUsage.usedAt).toBeDefined();
    }

    // 失敗した決済は含まれない
    const failedData = result.data.find(
      (item) => item.id === testFailedPayment.id,
    );
    expect(failedData).toBeUndefined();

    // ソート順の確認（利用日時の降順）
    for (let i = 0; i < result.data.length - 1; i++) {
      const currentUsedAt = result.data[i].pointRewardUsage.usedAt;
      const nextUsedAt = result.data[i + 1].pointRewardUsage.usedAt;
      if (currentUsedAt && nextUsedAt) {
        expect(
          DateTime.fromJSDate(currentUsedAt).toMillis(),
        ).toBeGreaterThanOrEqual(DateTime.fromJSDate(nextUsedAt).toMillis());
      }
    }
  });

  it("他の加盟店の管理者はアクセスできない", async () => {
    mockCheckCurrentUser(otherMerchantAdmin);

    const result = await listPointRewardUsageHistoriesForCsvAction(
      testMerchant.id,
    );

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("想定外の成功レスポンスが返されました");
    }

    expect(result.cause).toBeDefined();
    expect(result.cause.title).toBe(
      "ポイント交換商品利用履歴データの取得に失敗しました",
    );
  });

  it("一般ユーザーはアクセスできない", async () => {
    mockCheckCurrentUser(testUserWithAccount);

    const result = await listPointRewardUsageHistoriesForCsvAction(
      testMerchant.id,
    );

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("想定外の成功レスポンスが返されました");
    }

    expect(result.cause).toBeDefined();
    expect(result.cause.title).toBe(
      "ポイント交換商品利用履歴データの取得に失敗しました",
    );
  });
});
