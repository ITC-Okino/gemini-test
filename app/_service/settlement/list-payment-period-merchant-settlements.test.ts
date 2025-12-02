import { DateTime } from "@/core/lib/date";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestPaymentPeriodicMerchantSettlement } from "@/tests/generators/generate-test-payment-periodic-merchant-settlement";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithMerchantStore } from "@/tests/generators/generate-test-user-with-merchant-store";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { listPaymentPeriodMerchantSettlements } from "./list-payment-period-merchant-settlements";

describe("listPaymentPeriodMerchantSettlements", async () => {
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

  // 期間
  let testSettlementDate: string;
  let testPeriodFrom: string;
  let testPeriodTo: string;
  beforeEach(() => {
    // 前月の期間を設定（testSettlementDateが存在する場合はその日付の前月の期間を使用）
    const lastMonth = testSettlementDate
      ? DateTime.fromFormat(testSettlementDate, "yyyyMM").minus({
          months: 1,
        })
      : DateTime.now().minus({ months: 1 });

    testSettlementDate = lastMonth.toFormat("yyyyMM");
    testPeriodFrom = lastMonth.startOf("month").toFormat("yyyyMMdd");
    testPeriodTo = lastMonth.endOf("month").toFormat("yyyyMMdd");
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("自治体メンバーが正常に加盟店別精算データを取得できること", async () => {
    await mockCheckCurrentUser(testUserWithProviderMember);

    const testPaymentPeriodicMerchantSettlement =
      await generateTestPaymentPeriodicMerchantSettlement({
        merchantId: testMerchant.id,
        settlementDate: testSettlementDate,
      });

    const result = await listPaymentPeriodMerchantSettlements({
      from: testPeriodFrom,
      to: testPeriodTo,
      filter: {
        search: "",
      },
    });

    // テスト用の加盟店別精算データが1件以上取得されていること
    expect(result.settlements.length).toBeGreaterThanOrEqual(1);
    // testSettlementDateが最新の精算データとなるため、他のテストの影響を受けないよう型チェックを行う
    expect(result.isLatestPeriodSettlement).toBeTypeOf("boolean");

    // テスト用の加盟店別精算データが取得できていること
    expect(result.settlements).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: testPaymentPeriodicMerchantSettlement.id,
          merchantId: testMerchant.id,
          merchantName: testMerchant.name,
          settlementType: testPaymentPeriodicMerchantSettlement.settlementType,
          settlementAmount:
            testPaymentPeriodicMerchantSettlement.settlementAmount,
          status: "SUCCESS",
        }),
      ]),
    );
  });

  it("加盟店管理者が自身の加盟店の精算データを取得できること", async () => {
    await mockCheckCurrentUser(testUserWithMerchantAdmin);

    // テスト用の加盟店別精算データを生成
    const testPaymentPeriodicMerchantSettlement =
      await generateTestPaymentPeriodicMerchantSettlement({
        merchantId: testMerchant.id,
        settlementDate: testSettlementDate,
      });

    const result = await listPaymentPeriodMerchantSettlements({
      from: testPeriodFrom,
      to: testPeriodTo,
      filter: {
        search: "",
      },
      merchantId: testMerchant.id,
    });

    expect(result.settlements).toHaveLength(1);
    expect(result.settlements[0]).toMatchObject({
      id: testPaymentPeriodicMerchantSettlement.id,
      merchantId: testMerchant.id,
      merchantName: testMerchant.name,
      settlementType: testPaymentPeriodicMerchantSettlement.settlementType,
      settlementAmount: testPaymentPeriodicMerchantSettlement.settlementAmount,
      status: "SUCCESS",
    });
  });

  it("検索フィルターを使用して加盟店名で絞り込みができること", async () => {
    await mockCheckCurrentUser(testUserWithProviderMember);

    // テスト用の加盟店別精算データを生成
    await generateTestPaymentPeriodicMerchantSettlement({
      merchantId: testMerchant.id,
      settlementDate: testSettlementDate,
    });

    const { settlements } = await listPaymentPeriodMerchantSettlements({
      from: testPeriodFrom,
      to: testPeriodTo,
      filter: {
        search: testMerchant.name.substring(0, 3), // 加盟店名の一部で検索
      },
    });

    expect(settlements.length).toBeGreaterThanOrEqual(1);
    expect(settlements[0].merchantName).toContain(
      testMerchant.name.substring(0, 3),
    );
  });

  it("加盟店IDで検索できること", async () => {
    await mockCheckCurrentUser(testUserWithProviderMember);

    // テスト用の加盟店別精算データを生成
    await generateTestPaymentPeriodicMerchantSettlement({
      merchantId: testMerchant.id,
      settlementDate: testSettlementDate,
    });

    const result = await listPaymentPeriodMerchantSettlements({
      from: testPeriodFrom,
      to: testPeriodTo,
      filter: {
        search: testMerchant.id.substring(0, 5), // 加盟店IDの一部で検索
      },
    });

    expect(result.settlements).toHaveLength(1);
    expect(result.settlements[0].merchantId).toBe(testMerchant.id);
  });

  it("指定した権限がない場合にエラーが発生すること", async () => {
    // テスト用の店舗を生成
    const testMerchantStore = await generateTestMerchantStore({
      merchantId: testMerchant.id,
    });

    // テスト用の店舗管理者を生成
    const testUserWithMerchantStoreAdmin =
      await generateTestUserWithMerchantStore({
        merchantStoreId: testMerchantStore.id,
      });

    await mockCheckCurrentUser(testUserWithMerchantStoreAdmin);

    await expect(
      listPaymentPeriodMerchantSettlements({
        from: testPeriodFrom,
        to: testPeriodTo,
        filter: {
          search: "",
        },
      }),
    ).rejects.toThrow();
  });
});
