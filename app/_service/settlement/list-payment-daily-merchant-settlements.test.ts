import { DateTime } from "@/core/lib/date";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestPaymentDailyMerchantSettlement } from "@/tests/generators/generate-test-payment-daily-merchant-settlement";
import { generateTestPaymentPeriodicMerchantSettlement } from "@/tests/generators/generate-test-payment-periodic-merchant-settlement";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithMerchantStore } from "@/tests/generators/generate-test-user-with-merchant-store";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { listPaymentDailyMerchantSettlements } from "./list-payment-daily-merchant-settlements";

describe("listPaymentDailyMerchantSettlements", async () => {
  // テスト用の自治体メンバーユーザーを生成
  const testUserWithProviderMember = await generateTestUserWithProvider({
    role: "MEMBER",
  });

  // テスト用の加盟店を生成
  const testMerchant = await generateTestMerchant();

  // テスト対象外の加盟店を生成
  const anotherTestMerchant = await generateTestMerchant();

  // テスト用の加盟店管理者を生成
  const testUserWithMerchantAdmin = await generateTestUserWithMerchant({
    merchantId: testMerchant.id,
  });

  // 期間
  const lastMonth = DateTime.now().minus({ months: 1 });
  // 前月の期間を設定
  const settlementDate = lastMonth.toFormat("yyyyMM");
  const testSettlementPeriodFrom = lastMonth
    .startOf("month")
    .toFormat("yyyyMMdd");
  const testSettlementPeriodTo = lastMonth.endOf("month").toFormat("yyyyMMdd");

  // テスト用の日別精算データを生成
  const testPaymentDailySettlement =
    await generateTestPaymentDailyMerchantSettlement({
      merchantId: testMerchant.id,
      settlementDate: testSettlementPeriodFrom,
    });
  // テスト用の締め精算データを生成
  const testPaymentPeriodicSettlement =
    await generateTestPaymentPeriodicMerchantSettlement({
      merchantId: testMerchant.id,
      settlementDate: settlementDate,
    });

  // テスト対象外の日別精算データを生成
  await generateTestPaymentDailyMerchantSettlement({
    merchantId: anotherTestMerchant.id,
    settlementDate: testSettlementPeriodFrom,
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("自治体メンバーが正常に加盟店の精算データを取得できること", async () => {
    await mockCheckCurrentUser(testUserWithProviderMember);

    const result = await listPaymentDailyMerchantSettlements({
      settlementPeriod: {
        from: testSettlementPeriodFrom,
        to: testSettlementPeriodTo,
      },
      merchantId: testMerchant.id,
      loginUserRole: "provider",
    });

    // 加盟店情報が正しいこと
    expect(result.merchant).toEqual({
      id: testMerchant.id,
      name: testMerchant.name,
    });

    // 締め精算データが正しいこと
    expect(result.paymentPeriodicMerchantSettlement).toEqual({
      id: testPaymentPeriodicSettlement.id,
      settlementType: testPaymentPeriodicSettlement.settlementType,
      settlementAmount: testPaymentPeriodicSettlement.settlementAmount,
      chargeAmount: testPaymentPeriodicSettlement.chargeAmount,
      chargeCancelAmount: testPaymentPeriodicSettlement.chargeCancelAmount,
      chargeCancelFee: testPaymentPeriodicSettlement.chargeCancelFee,
      chargeCancelFeeConsumptionTax:
        testPaymentPeriodicSettlement.chargeCancelFeeConsumptionTax,
      chargeFee: testPaymentPeriodicSettlement.chargeFee,
      chargeFeeConsumptionTax:
        testPaymentPeriodicSettlement.chargeFeeConsumptionTax,
      paymentAmount: testPaymentPeriodicSettlement.paymentAmount,
      paymentCancelAmount: testPaymentPeriodicSettlement.paymentCancelAmount,
      paymentCancelFee: testPaymentPeriodicSettlement.paymentCancelFee,
      paymentCancelFeeConsumptionTax:
        testPaymentPeriodicSettlement.paymentCancelFeeConsumptionTax,
      paymentFee: testPaymentPeriodicSettlement.paymentFee,
      paymentFeeConsumptionTax:
        testPaymentPeriodicSettlement.paymentFeeConsumptionTax,
      pointPaymentAmount: testPaymentPeriodicSettlement.pointPaymentAmount,
      pointPaymentCancelAmount:
        testPaymentPeriodicSettlement.pointPaymentCancelAmount,
      pointPaymentCancelFee:
        testPaymentPeriodicSettlement.pointPaymentCancelFee,
      pointPaymentFee: testPaymentPeriodicSettlement.pointPaymentFee,
      pointRewardIssueCount:
        testPaymentPeriodicSettlement.pointRewardIssueCount,
      pointRewardUsageAmount:
        testPaymentPeriodicSettlement.pointRewardUsageAmount,
      pointRewardUsageConsumptionTax:
        testPaymentPeriodicSettlement.pointRewardUsageConsumptionTax,
      pointRewardUsageCount:
        testPaymentPeriodicSettlement.pointRewardUsageCount,
    });

    // 精算アイテムが1件取得されていること
    expect(result.settlementItems.length).toEqual(1);

    // テスト用の日別精算データが取得できていること
    expect(result.settlementItems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: testPaymentDailySettlement.id,
          settlementDate: testPaymentDailySettlement.settlementDate,
          chargeAmount: testPaymentDailySettlement.chargeAmount,
          chargeFee: testPaymentDailySettlement.chargeFee,
          chargeFeeConsumptionTax:
            testPaymentDailySettlement.chargeFeeConsumptionTax,
          chargeCancelAmount: testPaymentDailySettlement.chargeCancelAmount,
          chargeCancelFee: testPaymentDailySettlement.chargeCancelFee,
          chargeCancelFeeConsumptionTax:
            testPaymentDailySettlement.chargeCancelFeeConsumptionTax,
          paymentAmount: testPaymentDailySettlement.paymentAmount,
          paymentFee: testPaymentDailySettlement.paymentFee,
          paymentFeeConsumptionTax:
            testPaymentDailySettlement.paymentFeeConsumptionTax,
          paymentCancelAmount: testPaymentDailySettlement.paymentCancelAmount,
          paymentCancelFee: testPaymentDailySettlement.paymentCancelFee,
          paymentCancelFeeConsumptionTax:
            testPaymentDailySettlement.paymentCancelFeeConsumptionTax,
          pointPaymentAmount: testPaymentDailySettlement.pointPaymentAmount,
          pointPaymentFee: testPaymentDailySettlement.pointPaymentFee,
          pointPaymentCancelAmount:
            testPaymentDailySettlement.pointPaymentCancelAmount,
          pointPaymentCancelFee:
            testPaymentDailySettlement.pointPaymentCancelFee,
          pointRewardIssueCount:
            testPaymentDailySettlement.pointRewardIssueCount,
          pointRewardUsageCount:
            testPaymentDailySettlement.pointRewardUsageCount,
          pointRewardUsageAmount:
            testPaymentDailySettlement.pointRewardUsageAmount,
          pointRewardUsageConsumptionTax:
            testPaymentDailySettlement.pointRewardUsageConsumptionTax,
        }),
      ]),
    );

    // 合計値が計算されていること
    expect(result.paymentPeriodicMerchantSettlement).toBeDefined();
  });

  it("加盟店管理者が自身の加盟店の精算データを取得できること", async () => {
    await mockCheckCurrentUser(testUserWithMerchantAdmin);

    const result = await listPaymentDailyMerchantSettlements({
      settlementPeriod: {
        from: testSettlementPeriodFrom,
        to: testSettlementPeriodTo,
      },
      merchantId: testMerchant.id,
      loginUserRole: "merchant",
    });

    expect(result.merchant.id).toBe(testMerchant.id);
    expect(result.paymentPeriodicMerchantSettlement.id).toBe(
      testPaymentPeriodicSettlement.id,
    );
    expect(result.settlementItems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: testPaymentDailySettlement.id,
          settlementDate: testPaymentDailySettlement.settlementDate,
          chargeAmount: testPaymentDailySettlement.chargeAmount,
          chargeFee: testPaymentDailySettlement.chargeFee,
        }),
      ]),
    );
    expect(result.paymentPeriodicMerchantSettlement).toBeDefined();
  });

  it("存在しない加盟店IDの場合にエラーがスローされること", async () => {
    await mockCheckCurrentUser(testUserWithProviderMember);

    await expect(
      listPaymentDailyMerchantSettlements({
        settlementPeriod: {
          from: testSettlementPeriodFrom,
          to: testSettlementPeriodTo,
        },
        merchantId: "non-existent-merchant-id",
        loginUserRole: "provider",
      }),
    ).rejects.toThrow();
  });

  it("締め精算データが存在しない場合にエラーがスローされること", async () => {
    await mockCheckCurrentUser(testUserWithProviderMember);

    // 存在しない期間を指定
    const nonExistentPeriod = {
      from: "18880101",
      to: "18880131",
    };

    await expect(
      listPaymentDailyMerchantSettlements({
        settlementPeriod: nonExistentPeriod,
        merchantId: testMerchant.id,
        loginUserRole: "provider",
      }),
    ).rejects.toThrow();
  });

  it("権限のないユーザーが加盟店の精算データを取得できないこと", async () => {
    // テスト用の加盟店の加盟店ストアを生成
    const testMerchantStore = await generateTestMerchantStore({
      merchantId: testMerchant.id,
    });

    // 権限のないユーザーを使用
    const unauthorizedUser = await generateTestUserWithMerchantStore({
      merchantStoreId: testMerchantStore.id,
    });

    await mockCheckCurrentUser(unauthorizedUser);

    await expect(
      listPaymentDailyMerchantSettlements({
        settlementPeriod: {
          from: testSettlementPeriodFrom,
          to: testSettlementPeriodTo,
        },
        merchantId: testMerchant.id,
        loginUserRole: "merchant",
      }),
    ).rejects.toThrow();
  });
});
