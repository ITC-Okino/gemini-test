import { DateTime } from "@/core/lib/date";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestPaymentDailyMerchantStoreSettlement } from "@/tests/generators/generate-test-payment-daily-merchant-store-settlement";
import { generateTestPaymentPeriodMerchantStoreSettlement } from "@/tests/generators/generate-test-payment-period-merchant-store-settlement";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithMerchantStore } from "@/tests/generators/generate-test-user-with-merchant-store";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { listPaymentDailyMerchantStoreSettlements } from "./list-payment-daily-merchant-store-settlements";

describe("listPaymentDailyMerchantStoreSettlements", async () => {
  // テスト用の自治体メンバーユーザーを生成
  const testUserWithProviderMember = await generateTestUserWithProvider({
    role: "MEMBER",
  });

  // テスト用の加盟店を生成
  const testMerchant = await generateTestMerchant();

  // テスト用の加盟店管理者を生成
  const testUserWithMerchantAdmin = await generateTestUserWithMerchant({
    merchantId: testMerchant.id,
  });

  // テスト用の店舗を生成
  const testMerchantStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
  });

  // テスト対象外の店舗を生成
  const anotherTestMerchantStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
  });

  // 期間
  const lastMonth = DateTime.now().minus({ months: 1 });
  // 前月の期間を設定
  const testSettlementPeriodFrom = lastMonth
    .startOf("month")
    .toFormat("yyyyMMdd");
  const testSettlementPeriodTo = lastMonth.endOf("month").toFormat("yyyyMMdd");

  // テスト用の日別精算データを生成
  const testPaymentDailySettlement =
    await generateTestPaymentDailyMerchantStoreSettlement({
      merchantId: testMerchant.id,
      merchantStoreId: testMerchantStore.id,
      settlementDate: testSettlementPeriodFrom,
    });

  // テスト用の締め精算データを生成
  await generateTestPaymentPeriodMerchantStoreSettlement({
    merchantId: testMerchant.id,
    merchantStoreId: testMerchantStore.id,
    settlementDate: DateTime.fromFormat(
      testSettlementPeriodFrom,
      "yyyyMMdd",
    ).toFormat("yyyyMM"),
  });

  // テスト対象外の日別精算データを生成
  await generateTestPaymentDailyMerchantStoreSettlement({
    merchantId: testMerchant.id,
    merchantStoreId: anotherTestMerchantStore.id,
    settlementDate: testSettlementPeriodFrom,
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("自治体メンバーが正常に店舗の精算データを取得できること", async () => {
    await mockCheckCurrentUser(testUserWithProviderMember);

    const {
      store,
      merchant,
      settlementItems,
      paymentPeriodicMerchantStoreSettlement,
    } = await listPaymentDailyMerchantStoreSettlements({
      settlementPeriod: {
        from: testSettlementPeriodFrom,
        to: testSettlementPeriodTo,
      },
      storeId: testMerchantStore.id,
      loginUserRole: "provider",
    });

    // 店舗情報が正しいこと
    expect(store).toEqual({
      id: testMerchantStore.id,
      name: testMerchantStore.name,
    });

    // 加盟店情報が正しいこと
    expect(merchant).toEqual({
      id: testMerchant.id,
      name: testMerchant.name,
    });

    // 精算アイテムが1件取得されていること
    expect(settlementItems.length).toEqual(1);

    // テスト用の日別精算データが取得できていること
    expect(settlementItems).toEqual(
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

    expect(paymentPeriodicMerchantStoreSettlement).toBeDefined();
  });

  it("加盟店管理者が自身の加盟店の店舗精算データを取得できること", async () => {
    await mockCheckCurrentUser(testUserWithMerchantAdmin);

    const result = await listPaymentDailyMerchantStoreSettlements({
      settlementPeriod: {
        from: testSettlementPeriodFrom,
        to: testSettlementPeriodTo,
      },
      storeId: testMerchantStore.id,
      merchantId: testMerchant.id,
      loginUserRole: "merchant",
    });

    expect(result.store.id).toBe(testMerchantStore.id);
    expect(result.merchant.id).toBe(testMerchant.id);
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
    expect(result.paymentPeriodicMerchantStoreSettlement).toBeDefined();
  });

  it("存在しない店舗IDの場合にエラーがスローされること", async () => {
    await mockCheckCurrentUser(testUserWithProviderMember);

    await expect(
      listPaymentDailyMerchantStoreSettlements({
        settlementPeriod: {
          from: testSettlementPeriodFrom,
          to: testSettlementPeriodTo,
        },
        storeId: "non-existent-store-id",
        loginUserRole: "provider",
      }),
    ).rejects.toThrow();
  });

  it("加盟店管理者より下位ロールのユーザーが店舗精算データを取得できないこと", async () => {
    // テスト用の店舗管理者を生成
    const testUserWithMerchantStoreAdmin =
      await generateTestUserWithMerchantStore({
        merchantStoreId: testMerchantStore.id,
      });

    await mockCheckCurrentUser(testUserWithMerchantStoreAdmin);

    await expect(
      listPaymentDailyMerchantStoreSettlements({
        settlementPeriod: {
          from: testSettlementPeriodFrom,
          to: testSettlementPeriodTo,
        },
        storeId: testMerchantStore.id,
        merchantId: testMerchant.id,
        loginUserRole: "merchant",
      }),
    ).rejects.toThrow();
  });
});
