import { DateTime } from "@/core/lib/date";
import { getId } from "@/core/lib/utils/id";
import type { PageSizeEnum } from "@/core/types/data-table";
import { PaymentTypeEnum, ProcessStatusEnum } from "@/db/enum";
import { PointEventApplicationStatusEnum } from "@/db/schema/point.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestPayments } from "@/tests/generators/generate-test-payment";
import { generateTestPaymentOrders } from "@/tests/generators/generate-test-payment-order";
import { generateTestPointCategory } from "@/tests/generators/generate-test-point-category";
import { generateTestPointEvent } from "@/tests/generators/generate-test-point-event";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { getPointIssuanceSummary } from "./get-point-issuance-summary";

describe("getPointIssuanceSummary", async () => {
  // テスト用のユーザーを作成
  const testUserAccount = await generateTestUserWithAccount();

  // 自治体メンバーユーザーを作成
  const testProviderMemberUser = await generateTestUserWithProvider({
    role: "MEMBER",
  });

  // テスト用の加盟店を作成
  const testMerchant = await generateTestMerchant();

  // 加盟店メンバーユーザーを作成
  const testMerchantMemberUser = await generateTestUserWithMerchant({
    merchantId: testMerchant.id,
  });

  // テスト用のポイントカテゴリを作成
  const testPointCategory = await generateTestPointCategory();

  // テスト用のポイントイベントを作成
  const testEvent1 = await generateTestPointEvent({
    merchantId: testMerchant.id,
    pointCategoryId: testPointCategory.id,
    rewardPoint: 100,
    limitPoint: 1000,
    name: "テストポイントイベント1",
    applicationStatus: PointEventApplicationStatusEnum.APPROVED,
    validFrom: DateTime.fromObject({ year: 2024, month: 1, day: 1 })
      .startOf("day")
      .toJSDate(), // 2024年1月1日
    validTo: DateTime.fromObject({ year: 2024, month: 1, day: 10 })
      .endOf("day")
      .toJSDate(), // 2024年1月10日
  });

  // 2件の獲得履歴を作成
  const paymentOrders = await generateTestPaymentOrders(2, () => ({
    userAccountId: testUserAccount.userAccount.id,
  }));
  await generateTestPayments(paymentOrders.length, (index) => ({
    merchantId: testMerchant.id,
    pointEventId: testEvent1.id,
    type: PaymentTypeEnum.POINT_EVENT,
    status: ProcessStatusEnum.SUCCESS,
    price: testEvent1.rewardPoint,
    paymentOrderId: paymentOrders[index].id,
    tranAt: DateTime.fromObject({ year: 2024, month: 1, day: 2 })
      .startOf("day")
      .toJSDate(), // フィルター期間内の日付
  }));

  const testEvent2 = await generateTestPointEvent({
    merchantId: testMerchant.id,
    pointCategoryId: testPointCategory.id,
    rewardPoint: 200,
    limitPoint: 2000,
    name: "テストポイントイベント2",
    validFrom: DateTime.fromObject({ year: 2024, month: 1, day: 1 })
      .startOf("day")
      .toJSDate(), // 2024年2月1日
    validTo: DateTime.fromObject({ year: 2024, month: 1, day: 15 })
      .endOf("day")
      .toJSDate(), // 2024年2月15日
    applicationStatus: PointEventApplicationStatusEnum.APPROVED,
  });

  // 1件の獲得履歴を作成（1件は失敗の履歴）
  const paymentOrders2 = await generateTestPaymentOrders(2, () => ({
    userAccountId: testUserAccount.userAccount.id,
  }));
  await generateTestPayments(paymentOrders.length, (index) => ({
    merchantId: testMerchant.id,
    pointEventId: testEvent2.id,
    type: PaymentTypeEnum.POINT_EVENT,
    status: index === 0 ? ProcessStatusEnum.SUCCESS : ProcessStatusEnum.FAILED,
    price: testEvent2.rewardPoint,
    paymentOrderId: paymentOrders2[index].id,
    tranAt: DateTime.fromObject({ year: 2024, month: 1, day: 2 })
      .startOf("day")
      .toJSDate(), // フィルター期間内の日付
  }));

  const searchKeyword = getId();
  const testEvent3 = await generateTestPointEvent({
    merchantId: testMerchant.id,
    pointCategoryId: testPointCategory.id,
    rewardPoint: 300,
    limitPoint: 3000,
    name: `検索テストイベント${searchKeyword}`,
    validFrom: DateTime.fromObject({ year: 2024, month: 1, day: 1 })
      .startOf("day")
      .toJSDate(), // 2024年3月1日
    validTo: DateTime.fromObject({ year: 2024, month: 1, day: 30 })
      .endOf("day")
      .toJSDate(), // 2024年3月31日
    applicationStatus: PointEventApplicationStatusEnum.APPROVED,
  });

  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常にポイント発行集計を取得できる", async () => {
    mockCheckCurrentUser(testProviderMemberUser);

    const result = await getPointIssuanceSummary({
      filter: {
        from: DateTime.fromObject({ year: 2024, month: 1, day: 1 })
          .startOf("day")
          .toJSDate(), // 2024年1月1日
        to: DateTime.fromObject({ year: 2024, month: 1, day: 2 })
          .endOf("day")
          .toJSDate(), // 2024年1月2日
      },
    });

    expect(result.summary.totalIssuance).toBeGreaterThanOrEqual(400); // testEvent1: 100*2 + testEvent2: 200*1 = 400
    expect(result.count).toBeGreaterThanOrEqual(3);
    expect(result.summaries.length).toBeGreaterThanOrEqual(3);
    expect(result.summaries).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: testEvent1.id,
          name: testEvent1.name,
          issuanceCount: testEvent1.rewardPoint * 2,
        }),
        // 失敗した決済は集計に含まれないことを確認（issuanceCountが1件分のみ）
        expect.objectContaining({
          id: testEvent2.id,
          name: testEvent2.name,
          issuanceCount: testEvent2.rewardPoint,
        }),
        expect.objectContaining({
          id: testEvent3.id,
          name: testEvent3.name,
          issuanceCount: 0,
        }),
      ]),
    );
  });

  it("キーワード検索が正常に動作する", async () => {
    mockCheckCurrentUser(testProviderMemberUser);

    const result = await getPointIssuanceSummary({
      page: 0,
      pageSize: 10,
      filter: {
        search: searchKeyword,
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
        id: testEvent3.id,
        name: testEvent3.name,
        issuanceCount: 0,
      }),
    );
  });

  it("ページサイズが大きすぎる場合はエラーになる", async () => {
    mockCheckCurrentUser(testProviderMemberUser);

    await expect(
      getPointIssuanceSummary({
        page: 0,
        pageSize: 1000 as PageSizeEnum, // 最大サイズを超える
        filter: {
          from: DateTime.fromObject({ year: 2024, month: 1, day: 1 })
            .startOf("day")
            .toJSDate(), // 2024年1月1日
          to: DateTime.fromObject({ year: 2024, month: 3, day: 31 })
            .endOf("day")
            .toJSDate(), // 2024年3月31日
        },
      }),
    ).rejects.toThrow("ページサイズが大きすぎます");
  });

  it("期間外のデータは含まれない", async () => {
    mockCheckCurrentUser(testProviderMemberUser);

    const result = await getPointIssuanceSummary({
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
        id: testEvent1.id,
      }),
    );
  });

  it("自治体メンバー以下の権限ではアクセスできない", async () => {
    mockCheckCurrentUser(testMerchantMemberUser);

    await expect(
      getPointIssuanceSummary({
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
