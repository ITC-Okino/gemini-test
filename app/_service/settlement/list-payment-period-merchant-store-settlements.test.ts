import { DateTime } from "@/core/lib/date";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestPaymentPeriodMerchantStoreSettlement } from "@/tests/generators/generate-test-payment-period-merchant-store-settlement";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithMerchantStore } from "@/tests/generators/generate-test-user-with-merchant-store";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { listPaymentPeriodMerchantStoreSettlements } from "./list-payment-period-merchant-store-settlements";

describe("listPaymentPeriodMerchantStoreSettlements", async () => {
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

  it("自治体メンバーが正常に店舗別精算データを取得できること", async () => {
    await mockCheckCurrentUser(testUserWithProviderMember);

    const testPaymentPeriodMerchantStoreSettlement =
      await generateTestPaymentPeriodMerchantStoreSettlement({
        merchantId: testMerchant.id,
        merchantStoreId: testMerchantStore.id,
        settlementDate: testSettlementDate,
      });

    const result = await listPaymentPeriodMerchantStoreSettlements({
      from: testPeriodFrom,
      to: testPeriodTo,
    });

    // テスト用の店舗別精算データが1件以上取得されていること
    expect(result.length).toBeGreaterThanOrEqual(1);

    // テスト用の店舗別精算データが取得できていること
    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: testPaymentPeriodMerchantStoreSettlement.id,
          merchantStore: {
            id: testMerchantStore.id,
            name: testMerchantStore.name,
          },
          merchant: {
            id: testMerchant.id,
            name: testMerchant.name,
          },
        }),
      ]),
    );
  });

  it("加盟店管理者が自身の加盟店の店舗別精算データを取得できること", async () => {
    await mockCheckCurrentUser(testUserWithMerchantAdmin);

    // テスト用の店舗別精算データを生成
    await generateTestPaymentPeriodMerchantStoreSettlement({
      merchantStoreId: testMerchantStore.id,
      settlementDate: testSettlementDate,
      merchantId: testMerchant.id,
    });

    const result = await listPaymentPeriodMerchantStoreSettlements({
      from: testPeriodFrom,
      to: testPeriodTo,
      merchantId: testMerchant.id,
    });

    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      merchantStore: {
        id: testMerchantStore.id,
        name: testMerchantStore.name,
      },
      merchant: {
        id: testMerchant.id,
        name: testMerchant.name,
      },
    });
  });

  it("検索フィルターを使用して店舗名で絞り込みができること", async () => {
    await mockCheckCurrentUser(testUserWithProviderMember);

    // テスト用の店舗別精算データを生成
    await generateTestPaymentPeriodMerchantStoreSettlement({
      merchantStoreId: testMerchantStore.id,
      merchantId: testMerchant.id,
      settlementDate: testSettlementDate,
    });

    const result = await listPaymentPeriodMerchantStoreSettlements({
      from: testPeriodFrom,
      to: testPeriodTo,
      filter: {
        search: testMerchantStore.name.substring(0, 3), // 店舗名の一部で検索
      },
    });

    expect(result).toHaveLength(1);
    expect(result[0].merchantStore.name).toContain(
      testMerchantStore.name.substring(0, 3),
    );
  });

  it("検索フィルターを使用して加盟店名で絞り込みができること", async () => {
    await mockCheckCurrentUser(testUserWithProviderMember);

    // テスト用の店舗別精算データを生成
    await generateTestPaymentPeriodMerchantStoreSettlement({
      merchantStoreId: testMerchantStore.id,
      merchantId: testMerchant.id,
      settlementDate: testSettlementDate,
    });

    const result = await listPaymentPeriodMerchantStoreSettlements({
      from: testPeriodFrom,
      to: testPeriodTo,
      filter: {
        search: testMerchant.name.substring(0, 3), // 加盟店名の一部で検索
      },
    });

    expect(result).toHaveLength(1);
    expect(result[0].merchant.name).toContain(
      testMerchant.name.substring(0, 3),
    );
  });

  it("加盟店管理者より下位ロールのユーザーが店舗別精算データを取得できないこと", async () => {
    // テスト用の店舗管理者を生成
    const testUserWithMerchantStoreAdmin =
      await generateTestUserWithMerchantStore({
        merchantStoreId: testMerchantStore.id,
      });

    await mockCheckCurrentUser(testUserWithMerchantStoreAdmin);

    await expect(
      listPaymentPeriodMerchantStoreSettlements({
        from: testPeriodFrom,
        to: testPeriodTo,
      }),
    ).rejects.toThrow();
  });
});
