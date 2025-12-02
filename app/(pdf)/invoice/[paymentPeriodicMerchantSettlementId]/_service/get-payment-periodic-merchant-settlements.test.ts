import { DateTime } from "@/core/lib/date";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestPaymentPeriodicMerchantSettlement } from "@/tests/generators/generate-test-payment-periodic-merchant-settlement";
import { generateTestUserWithMerchantStore } from "@/tests/generators/generate-test-user-with-merchant-store";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { getPaymentPeriodicMerchantSettlements } from "./get-payment-periodic-merchant-settlements";

describe("getPaymentPeriodicMerchantSettlements", async () => {
  const testUserWithProviderAdmin = await generateTestUserWithProvider({
    role: "ADMIN",
  });

  // テスト用の加盟店を生成
  const testMerchant = await generateTestMerchant();

  // テスト用の締め精算期間
  const testMerchantSettlementPeriodDate = DateTime.now()
    .minus({ months: 1 })
    .toFormat("yyyyMM");

  // テスト用の加盟店月締め精算データを生成
  const testSettlement = await generateTestPaymentPeriodicMerchantSettlement({
    merchantId: testMerchant.id,
    settlementType: "PAYMENT",
    settlementDate: testMerchantSettlementPeriodDate,
    settlementAmount: 10000,
    settlementPaymentAmount: 8000,
    settlementBillingAmount: 12000,
    prevPeriodCarryoverAmount: 2000,
    nextPeriodCarryoverAmount: 3000,
    chargeAmount: 5000,
    chargeFee: 500,
    chargeFeeConsumptionTax: 50,
    chargeCancelAmount: 1000,
    chargeCancelFee: 100,
    chargeCancelFeeConsumptionTax: 10,
    paymentAmount: 3000,
    paymentFee: 300,
    paymentFeeConsumptionTax: 30,
    paymentCancelAmount: 500,
    paymentCancelFee: 50,
    paymentCancelFeeConsumptionTax: 5,
    pointPaymentAmount: 2000,
    pointPaymentFee: 200,
    pointPaymentCancelAmount: 300,
    pointPaymentCancelFee: 30,
    pointRewardUsageCount: 10,
    pointRewardUsageAmount: 1000,
    pointRewardUsageConsumptionTax: 100,
    status: "SUCCESS",
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("自治体メンバーが正常に締め精算データを取得できること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    const result = await getPaymentPeriodicMerchantSettlements({
      paymentPeriodicMerchantSettlementId: testSettlement.id,
    });

    expect(result).toMatchObject({
      updatedAt: testSettlement.updatedAt,
      settlementPeriodFrom: testSettlement.settlementPeriodFrom,
      settlementPeriodTo: testSettlement.settlementPeriodTo,
      issueNumber: testSettlement.issueNumber,
      settlementType: testSettlement.settlementType,
      settlementAmount: testSettlement.settlementAmount,
      settlementPaymentAmount: testSettlement.settlementPaymentAmount,
      settlementBillingAmount: testSettlement.settlementBillingAmount,
      prevPeriodCarryoverAmount: testSettlement.prevPeriodCarryoverAmount,
      nextPeriodCarryoverAmount: testSettlement.nextPeriodCarryoverAmount,
      chargeAmount:
        testSettlement.chargeAmount - testSettlement.chargeCancelAmount,
      chargeFee: testSettlement.chargeFee - testSettlement.chargeCancelFee,
      chargeFeeConsumptionTax:
        testSettlement.chargeFeeConsumptionTax -
        testSettlement.chargeCancelFeeConsumptionTax,
      paymentAmount:
        testSettlement.paymentAmount - testSettlement.paymentCancelAmount,
      paymentFee: testSettlement.paymentFee - testSettlement.paymentCancelFee,
      paymentFeeConsumptionTax:
        testSettlement.paymentFeeConsumptionTax -
        testSettlement.paymentCancelFeeConsumptionTax,
      pointPaymentAmount:
        testSettlement.pointPaymentAmount -
        testSettlement.pointPaymentCancelAmount,
      pointPaymentFee:
        testSettlement.pointPaymentFee - testSettlement.pointPaymentCancelFee,
      pointRewardUsageCount: testSettlement.pointRewardUsageCount,
      pointRewardUsageAmount: testSettlement.pointRewardUsageAmount,
      pointRewardUsageConsumptionTax:
        testSettlement.pointRewardUsageConsumptionTax,
      merchant: {
        name: testMerchant.name,
      },
    });
  });

  it("加盟店メンバーが正常に締め精算データを取得できること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    const result = await getPaymentPeriodicMerchantSettlements({
      paymentPeriodicMerchantSettlementId: testSettlement.id,
    });

    expect(result).toMatchObject({
      updatedAt: testSettlement.updatedAt,
      settlementPeriodFrom: testSettlement.settlementPeriodFrom,
      settlementPeriodTo: testSettlement.settlementPeriodTo,
      issueNumber: testSettlement.issueNumber,
      settlementType: testSettlement.settlementType,
      settlementAmount: testSettlement.settlementAmount,
      settlementPaymentAmount: testSettlement.settlementPaymentAmount,
      settlementBillingAmount: testSettlement.settlementBillingAmount,
      prevPeriodCarryoverAmount: testSettlement.prevPeriodCarryoverAmount,
      nextPeriodCarryoverAmount: testSettlement.nextPeriodCarryoverAmount,
      chargeAmount:
        testSettlement.chargeAmount - testSettlement.chargeCancelAmount,
      chargeFee: testSettlement.chargeFee - testSettlement.chargeCancelFee,
      chargeFeeConsumptionTax:
        testSettlement.chargeFeeConsumptionTax -
        testSettlement.chargeCancelFeeConsumptionTax,
      paymentAmount:
        testSettlement.paymentAmount - testSettlement.paymentCancelAmount,
      paymentFee: testSettlement.paymentFee - testSettlement.paymentCancelFee,
      paymentFeeConsumptionTax:
        testSettlement.paymentFeeConsumptionTax -
        testSettlement.paymentCancelFeeConsumptionTax,
      pointPaymentAmount:
        testSettlement.pointPaymentAmount -
        testSettlement.pointPaymentCancelAmount,
      pointPaymentFee:
        testSettlement.pointPaymentFee - testSettlement.pointPaymentCancelFee,
      pointRewardUsageCount: testSettlement.pointRewardUsageCount,
      pointRewardUsageAmount: testSettlement.pointRewardUsageAmount,
      pointRewardUsageConsumptionTax:
        testSettlement.pointRewardUsageConsumptionTax,
      merchant: {
        name: testMerchant.name,
      },
    });
  });

  it("存在しない締め精算IDを指定した場合、エラーが発生すること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    await expect(
      getPaymentPeriodicMerchantSettlements({
        paymentPeriodicMerchantSettlementId: "non-existent-id",
      }),
    ).rejects.toThrow("締め精算データが存在しません");
  });

  it("SUCCESS以外のステータスの締め精算データを指定した場合、エラーが発生すること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    const testSettlement = await generateTestPaymentPeriodicMerchantSettlement({
      merchantId: testMerchant.id,
      status: "PROCESSING",
      settlementDate: DateTime.now().minus({ months: 2 }).toFormat("yyyyMM"), // ユニーク制約を回避するために異なる締め精算期間を指定
    });

    await expect(
      getPaymentPeriodicMerchantSettlements({
        paymentPeriodicMerchantSettlementId: testSettlement.id,
      }),
    ).rejects.toThrow("締め精算データが存在しません");
  });

  it("請求金額が0円の請求精算データを指定した場合、エラーが発生すること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    const testSettlement = await generateTestPaymentPeriodicMerchantSettlement({
      merchantId: testMerchant.id,
      settlementType: "BILLING",
      settlementAmount: 0, // 請求金額が0円未満
    });

    await expect(
      getPaymentPeriodicMerchantSettlements({
        paymentPeriodicMerchantSettlementId: testSettlement.id,
      }),
    ).rejects.toThrow("締め精算データが存在しません");
  });

  it("支払い金額が1000円未満の支払精算データを指定した場合、エラーが発生すること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    const settlementDate = DateTime.now()
      .minus({ months: 3 })
      .toFormat("yyyyMM");
    const testSettlement = await generateTestPaymentPeriodicMerchantSettlement({
      merchantId: testMerchant.id,
      settlementType: "PAYMENT",
      settlementAmount: 500, // 精算金額が1000円未満
      settlementDate, // 異なる締め精算期間を指定
    });

    await expect(
      getPaymentPeriodicMerchantSettlements({
        paymentPeriodicMerchantSettlementId: testSettlement.id,
      }),
    ).rejects.toThrow("締め精算データが存在しません");
  });

  it("加盟店メンバーのロール以下の権限のユーザーがアクセスした場合、エラーが発生すること", async () => {
    const testMerchantStore = await generateTestMerchantStore({
      merchantId: testMerchant.id,
    });

    const testMerchantStoreMember = await generateTestUserWithMerchantStore({
      merchantStoreId: testMerchantStore.id,
    });
    await mockCheckCurrentUser(testMerchantStoreMember);

    await expect(
      getPaymentPeriodicMerchantSettlements({
        paymentPeriodicMerchantSettlementId: testSettlement.id,
      }),
    ).rejects.toThrow();
  });
});
