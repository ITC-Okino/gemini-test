import { DateTime } from "@/core/lib/date";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestPaymentPeriodicMerchantSettlement } from "@/tests/generators/generate-test-payment-periodic-merchant-settlement";
import { generateTestUser } from "@/tests/generators/generate-test-user";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { listPaymentPeriodicMerchantSettlement } from "./list-settlements";

describe("listPaymentPeriodicMerchantSettlement", async () => {
  // テスト用の加盟店を生成
  const testMerchant = await generateTestMerchant();

  // テスト用の加盟店管理者を生成
  const testUserWithMerchantAdmin = await generateTestUserWithMerchant({
    merchantId: testMerchant.id,
  });

  // 期間
  const lastMonth = DateTime.now().minus({ months: 1 });
  const settlementDate = lastMonth.toFormat("yyyyMM");

  // テスト用の締め精算データを生成
  const testPaymentPeriodicSettlement =
    await generateTestPaymentPeriodicMerchantSettlement({
      merchantId: testMerchant.id,
      settlementDate: settlementDate,
    });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("加盟店管理者が自身の加盟店の精算データを取得できること", async () => {
    await mockCheckCurrentUser(testUserWithMerchantAdmin);

    const result = await listPaymentPeriodicMerchantSettlement({
      merchantId: testMerchant.id,
      filter: {
        year: lastMonth.year,
        month: lastMonth.month,
      },
    });

    expect(result.settlements).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: testPaymentPeriodicSettlement.id,
          settlementPeriodFrom:
            testPaymentPeriodicSettlement.settlementPeriodFrom,
          settlementPeriodTo: testPaymentPeriodicSettlement.settlementPeriodTo,
        }),
      ]),
    );
    expect(result.count).toBeGreaterThanOrEqual(1);
    expect(result.oldestPeriodFrom).toBeDefined();
  });

  it("権限のないユーザーが精算データを取得できないこと", async () => {
    // 権限のないユーザーを使用
    const unauthorizedUser = await generateTestUser();

    await mockCheckCurrentUser(unauthorizedUser);

    await expect(
      listPaymentPeriodicMerchantSettlement({
        merchantId: testMerchant.id,
      }),
    ).rejects.toThrow();
  });
});
