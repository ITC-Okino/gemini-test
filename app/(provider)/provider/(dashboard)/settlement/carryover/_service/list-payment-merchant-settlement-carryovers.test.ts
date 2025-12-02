import { DateTime } from "@/core/lib/date";
import { generateTestMerchants } from "@/tests/generators/generate-test-merchant";
import { generateTestPaymentPeriodicMerchantSettlements } from "@/tests/generators/generate-test-payment-periodic-merchant-settlement";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { listPaymentMerchantSettlementCarryovers } from "./list-payment-merchant-settlement-carryovers";

describe.skip("listPaymentMerchantSettlementCarryovers", async () => {
  const testUserWithProviderAdmin = await generateTestUserWithProvider({
    role: "ADMIN",
  });

  // テスト用の加盟店を生成
  const testMerchants = await generateTestMerchants({
    count: 2,
  });

  // 期間（yyyyMMdd）
  let testSettlementPeriodDate: string | undefined;

  beforeEach(() => {
    // 一ヶ月前に更新
    testSettlementPeriodDate = testSettlementPeriodDate
      ? DateTime.fromFormat(testSettlementPeriodDate, "yyyyMM")
          .minus({ months: 1 })
          .toFormat("yyyyMMdd")
      : DateTime.now().minus({ months: 1 }).toFormat("yyyyMM");
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("正常に繰越残高データを取得できること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    const testSettlements =
      await generateTestPaymentPeriodicMerchantSettlements(
        testMerchants.length,
        (index) => ({
          merchantId: testMerchants[index].id,
          settlementDate: testSettlementPeriodDate,
          prevPeriodCarryoverAmount: Math.floor(Math.random() * 10000),
          nextPeriodCarryoverAmount: Math.floor(Math.random() * 100000),
          status: "SUCCESS",
        }),
      );

    const result = await listPaymentMerchantSettlementCarryovers();

    // 期間・精算データの総数をチェック
    expect(result.period).toMatchObject({
      from: testSettlements[0].settlementPeriodFrom,
      to: testSettlements[0].settlementPeriodTo,
    });

    expect(result.totalCount).toBeGreaterThanOrEqual(testSettlements.length);

    // 精算データをチェック（期待値が含まれているかどうか）
    testSettlements.forEach((settlement, index) => {
      expect(result.carryoverList).toContainEqual({
        prevPeriodCarryoverAmount: settlement.prevPeriodCarryoverAmount,
        nextPeriodCarryoverAmount: settlement.nextPeriodCarryoverAmount,
        merchant: {
          id: testMerchants[index].id,
          name: testMerchants[index].name,
        },
      });
    });
  });

  it("繰越が発生していない場合、空の配列が返ること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    // テスト実行時の日付をモック
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2099-09-01"));

    const result = await listPaymentMerchantSettlementCarryovers({});

    expect(result).toMatchObject({
      period: null,
      carryoverList: [],
      totalCount: 0,
    });
  });

  it("自治体メンバー以外のユーザーがアクセスした場合、エラーが発生すること", async () => {
    const testMerchantMember = await generateTestUserWithMerchant({
      merchantId: testMerchants[0].id,
    });

    await mockCheckCurrentUser(testMerchantMember);

    await expect(listPaymentMerchantSettlementCarryovers()).rejects.toThrow();
  });
});
