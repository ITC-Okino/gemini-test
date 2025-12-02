import { DateTime } from "@/core/lib/date";
import type { PageSizeEnum } from "@/core/types/data-table";
import { PaymentTypeEnum, ProcessStatusEnum } from "@/db/enum";
import { PointEventApplicationStatusEnum } from "@/db/schema/point.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestPayments } from "@/tests/generators/generate-test-payment";
import { generateTestPaymentOrders } from "@/tests/generators/generate-test-payment-order";
import { generateTestPointCategory } from "@/tests/generators/generate-test-point-category";
import { generateTestPointEvent } from "@/tests/generators/generate-test-point-event";
import { generateTestProviderDivision } from "@/tests/generators/generate-test-provider-division";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { getPointIssuanceSummaryByMerchantDivision } from "./get-point-issuance-summary-by-merchant-division";

describe("getPointIssuanceSummaryByMerchantDivision", async () => {
  // テスト用のユーザーを作成
  const testUserAccount = await generateTestUserWithAccount();

  // 自治体メンバーユーザーを作成
  const testProviderMemberUser = await generateTestUserWithProvider({
    role: "MEMBER",
  });

  // テスト用の加盟店を作成
  const testMerchant1 = await generateTestMerchant({
    name: "テスト加盟店1",
  });
  const testMerchant2 = await generateTestMerchant({
    name: "テスト加盟店2",
  });

  // テスト用の部門を作成
  const testProviderDivision1 = await generateTestProviderDivision({
    name: "テスト部門1",
  });
  const testProviderDivision2 = await generateTestProviderDivision({
    name: "テスト部門2",
  });

  // 加盟店メンバーユーザーを作成
  const testMerchantMemberUser = await generateTestUserWithMerchant({
    merchantId: testMerchant1.id,
  });

  // テスト用のポイントカテゴリを作成
  const testPointCategory = await generateTestPointCategory();

  // テスト用のポイントイベントを作成（加盟店）
  const testEvent1 = await generateTestPointEvent({
    merchantId: testMerchant1.id,
    pointCategoryId: testPointCategory.id,
    rewardPoint: 100,
    limitPoint: 1000,
    name: "テストポイントイベント1",
    validFrom: DateTime.fromObject({ year: 2024, month: 1, day: 1 })
      .startOf("day")
      .toJSDate(), // 2024年1月1日
    validTo: DateTime.fromObject({ year: 2024, month: 1, day: 10 })
      .endOf("day")
      .toJSDate(), // 2024年1月10日
    applicationStatus: PointEventApplicationStatusEnum.APPROVED,
  });

  // 2件の獲得履歴を作成
  const paymentOrders1 = await generateTestPaymentOrders(2, () => ({
    userAccountId: testUserAccount.userAccount.id,
  }));
  await generateTestPayments(paymentOrders1.length, (index) => ({
    merchantId: testMerchant1.id,
    pointEventId: testEvent1.id,
    type: PaymentTypeEnum.POINT_EVENT,
    status: ProcessStatusEnum.SUCCESS,
    price: testEvent1.rewardPoint,
    paymentOrderId: paymentOrders1[index].id,
    tranAt: DateTime.fromObject({ year: 2024, month: 1, day: 2 })
      .startOf("day")
      .toJSDate(), // フィルター期間内の日付
  }));

  // テスト用のポイントイベントを作成（部門）
  const testEvent2 = await generateTestPointEvent({
    providerDivisionId: testProviderDivision1.id,
    pointCategoryId: testPointCategory.id,
    rewardPoint: 200,
    limitPoint: 2000,
    name: "テストポイントイベント2",
    validFrom: DateTime.fromObject({ year: 2024, month: 1, day: 1 })
      .startOf("day")
      .toJSDate(), // 2024年1月1日
    validTo: DateTime.fromObject({ year: 2024, month: 1, day: 15 })
      .endOf("day")
      .toJSDate(), // 2024年1月15日
    applicationStatus: undefined, // 部門イベントは applicationStatus が undefined
  });

  // 1件の獲得履歴を作成（1件は失敗の履歴）
  const paymentOrders2 = await generateTestPaymentOrders(2, () => ({
    userAccountId: testUserAccount.userAccount.id,
  }));
  await generateTestPayments(paymentOrders2.length, (index) => ({
    providerDivisionId: testProviderDivision1.id,
    pointEventId: testEvent2.id,
    type: PaymentTypeEnum.POINT_EVENT,
    status: index === 0 ? ProcessStatusEnum.SUCCESS : ProcessStatusEnum.FAILED,
    price: testEvent2.rewardPoint,
    paymentOrderId: paymentOrders2[index].id,
    tranAt: DateTime.fromObject({ year: 2024, month: 1, day: 2 })
      .startOf("day")
      .toJSDate(), // フィルター期間内の日付
  }));

  // 検索用のキーワード
  const testEvent3 = await generateTestPointEvent({
    merchantId: testMerchant2.id,
    pointCategoryId: testPointCategory.id,
    rewardPoint: 300,
    limitPoint: 3000,
    name: "検索テストイベント",
    validFrom: DateTime.fromObject({ year: 2024, month: 1, day: 1 })
      .startOf("day")
      .toJSDate(), // 2024年1月1日
    validTo: DateTime.fromObject({ year: 2024, month: 1, day: 30 })
      .endOf("day")
      .toJSDate(), // 2024年1月30日
    applicationStatus: PointEventApplicationStatusEnum.APPROVED,
  });

  // 3件の獲得履歴を作成
  const paymentOrders3 = await generateTestPaymentOrders(3, () => ({
    userAccountId: testUserAccount.userAccount.id,
  }));
  await generateTestPayments(paymentOrders3.length, (index) => ({
    merchantId: testMerchant2.id,
    pointEventId: testEvent3.id,
    type: PaymentTypeEnum.POINT_EVENT,
    status: ProcessStatusEnum.SUCCESS,
    price: testEvent3.rewardPoint,
    paymentOrderId: paymentOrders3[index].id,
    tranAt: DateTime.fromObject({ year: 2024, month: 1, day: 2 })
      .startOf("day")
      .toJSDate(), // フィルター期間内の日付
  }));

  // フィルター用の部門イベント
  const testEvent4 = await generateTestPointEvent({
    providerDivisionId: testProviderDivision2.id,
    pointCategoryId: testPointCategory.id,
    rewardPoint: 400,
    limitPoint: 4000,
    name: "フィルターテストイベント",
    validFrom: DateTime.fromObject({ year: 2024, month: 1, day: 1 })
      .startOf("day")
      .toJSDate(), // 2024年1月1日
    validTo: DateTime.fromObject({ year: 2024, month: 1, day: 20 })
      .endOf("day")
      .toJSDate(), // 2024年1月20日
    applicationStatus: undefined, // 部門イベントは applicationStatus が undefined
  });

  // 1件の獲得履歴を作成
  const paymentOrders4 = await generateTestPaymentOrders(1, () => ({
    userAccountId: testUserAccount.userAccount.id,
  }));
  await generateTestPayments(paymentOrders4.length, (index) => ({
    providerDivisionId: testProviderDivision2.id,
    pointEventId: testEvent4.id,
    type: PaymentTypeEnum.POINT_EVENT,
    status: ProcessStatusEnum.SUCCESS,
    price: testEvent4.rewardPoint,
    paymentOrderId: paymentOrders4[index].id,
    tranAt: DateTime.fromObject({ year: 2024, month: 1, day: 2 })
      .startOf("day")
      .toJSDate(), // フィルター期間内の日付
  }));

  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常に加盟店・部門別のポイント発行集計を取得できる", async () => {
    mockCheckCurrentUser(testProviderMemberUser);

    const result = await getPointIssuanceSummaryByMerchantDivision({
      filter: {
        from: DateTime.fromObject({ year: 2024, month: 1, day: 1 })
          .startOf("day")
          .toJSDate(), // 2024年1月1日
        to: DateTime.fromObject({ year: 2024, month: 1, day: 2 })
          .endOf("day")
          .toJSDate(), // 2024年1月2日
      },
    });
    expect(result.summary.totalIssuance).toBeGreaterThanOrEqual(1700); // testEvent1: 100*2 + testEvent2: 200*1 + testEvent3: 300*3 + testEvent4: 400*1 = 1700
    expect(result.count).toBeGreaterThanOrEqual(4);
    expect(result.summaries.length).toBeGreaterThanOrEqual(4);
    expect(result.summaries).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          sponsor: testMerchant1.name,
          issuanceCount: testEvent1.rewardPoint * 2,
        }),
        expect.objectContaining({
          sponsor: testProviderDivision1.name,
          issuanceCount: testEvent2.rewardPoint,
        }),
        expect.objectContaining({
          sponsor: testMerchant2.name,
          issuanceCount: testEvent3.rewardPoint * 3,
        }),
        expect.objectContaining({
          sponsor: testProviderDivision2.name,
          issuanceCount: testEvent4.rewardPoint,
        }),
      ]),
    );
  });

  it("キーワード検索が正常に動作する", async () => {
    mockCheckCurrentUser(testProviderMemberUser);

    const result = await getPointIssuanceSummaryByMerchantDivision({
      filter: {
        search: testMerchant2.name,
        from: DateTime.fromObject({ year: 2024, month: 1, day: 1 })
          .startOf("day")
          .toJSDate(), // 2024年1月1日
        to: DateTime.fromObject({ year: 2024, month: 1, day: 30 })
          .endOf("day")
          .toJSDate(), // 2024年1月30日
      },
    });

    expect(result.count).toBe(1);
    expect(result.summaries).toHaveLength(1);
    expect(result.summaries[0]).toEqual(
      expect.objectContaining({
        sponsor: testMerchant2.name,
        issuanceCount: testEvent3.rewardPoint * 3,
      }),
    );
  });

  it("主催フィルターが正常に動作する", async () => {
    mockCheckCurrentUser(testProviderMemberUser);

    const result = await getPointIssuanceSummaryByMerchantDivision({
      page: 0,
      pageSize: 10,
      filter: {
        sponsor: [testProviderDivision2.id],
        from: DateTime.fromObject({ year: 2024, month: 1, day: 1 })
          .startOf("day")
          .toJSDate(), // 2024年1月1日
        to: DateTime.fromObject({ year: 2024, month: 1, day: 30 })
          .endOf("day")
          .toJSDate(), // 2024年1月30日
      },
    });

    expect(result.count).toBe(1);
    expect(result.summaries).toHaveLength(1);
    expect(result.summaries[0]).toEqual(
      expect.objectContaining({
        sponsor: testProviderDivision2.name,
        issuanceCount: testEvent4.rewardPoint,
      }),
    );
  });

  it("複数の主催フィルターが正常に動作する", async () => {
    mockCheckCurrentUser(testProviderMemberUser);

    const result = await getPointIssuanceSummaryByMerchantDivision({
      page: 0,
      pageSize: 10,
      filter: {
        sponsor: [testMerchant1.id, testProviderDivision1.id],
        from: DateTime.fromObject({ year: 2024, month: 1, day: 1 })
          .startOf("day")
          .toJSDate(), // 2024年1月1日
        to: DateTime.fromObject({ year: 2024, month: 1, day: 30 })
          .endOf("day")
          .toJSDate(), // 2024年1月30日
      },
    });

    expect(result.count).toBe(2);
    expect(result.summaries).toHaveLength(2);
    expect(result.summaries).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          sponsor: testMerchant1.name,
          issuanceCount: testEvent1.rewardPoint * 2,
        }),
        expect.objectContaining({
          sponsor: testProviderDivision1.name,
          issuanceCount: testEvent2.rewardPoint,
        }),
      ]),
    );
  });

  it("ページサイズが大きすぎる場合はエラーになる", async () => {
    mockCheckCurrentUser(testProviderMemberUser);

    await expect(
      getPointIssuanceSummaryByMerchantDivision({
        page: 0,
        pageSize: 1000 as PageSizeEnum, // 最大サイズを超える
        filter: {
          from: DateTime.fromObject({ year: 2024, month: 1, day: 1 })
            .startOf("day")
            .toJSDate(),
          to: DateTime.fromObject({ year: 2024, month: 1, day: 30 })
            .endOf("day")
            .toJSDate(),
        },
      }),
    ).rejects.toThrow("ページサイズが大きすぎます");
  });

  it("期間外のデータは含まれない", async () => {
    mockCheckCurrentUser(testProviderMemberUser);

    const result = await getPointIssuanceSummaryByMerchantDivision({
      page: 0,
      pageSize: 10,
      filter: {
        from: DateTime.fromObject({ year: 2024, month: 4, day: 1 })
          .startOf("day")
          .toJSDate(), // 2024年4月1日
        to: DateTime.fromObject({ year: 2024, month: 4, day: 30 })
          .endOf("day")
          .toJSDate(), // 2024年4月30日
      },
    });

    // 結果にtestEvent1が含まれていないことを確認
    expect(result.summaries).not.toContain(
      expect.objectContaining({
        sponsor: testMerchant1.name,
      }),
    );
  });

  it("自治体メンバー以下の権限ではアクセスできない", async () => {
    mockCheckCurrentUser(testMerchantMemberUser);

    await expect(
      getPointIssuanceSummaryByMerchantDivision({
        page: 0,
        pageSize: 10,
        filter: {
          from: DateTime.now().startOf("day").toJSDate(),
          to: DateTime.now().plus({ days: 7 }).endOf("day").toJSDate(), // 7日後
        },
      }),
    ).rejects.toThrow();
  });
});
