import { DateTime } from "@/core/lib/date";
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
import { listPointIssuanceSummaryByMerchantDivisionForCsvAction } from "./list-point-issuance-summary-by-merchant-division-for-csv-action";

describe("listPointIssuanceSummaryByMerchantDivisionForCsvAction", async () => {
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

  // テスト用の自治体部門を作成
  const testProviderDivision = await generateTestProviderDivision({
    name: "テスト部門",
  });

  // テスト用の加盟店作成ポイントイベント（承認済み）
  const merchantEvent = await generateTestPointEvent({
    merchantId: testMerchant.id,
    pointCategoryId: testPointCategory.id,
    rewardPoint: 100,
    limitPoint: 1000,
    name: "加盟店イベント",
    applicationStatus: PointEventApplicationStatusEnum.APPROVED,
    validFrom: DateTime.fromObject({ year: 2024, month: 1, day: 1 })
      .startOf("day")
      .toJSDate(),
    validTo: DateTime.fromObject({ year: 2024, month: 1, day: 10 })
      .endOf("day")
      .toJSDate(),
  });

  // テスト用の自治体作成ポイントイベント（部門指定）
  const providerEvent = await generateTestPointEvent({
    merchantId: undefined,
    providerDivisionId: testProviderDivision.id,
    pointCategoryId: testPointCategory.id,
    rewardPoint: 200,
    limitPoint: 2000,
    name: "自治体部門イベント",
    applicationStatus: undefined,
    validFrom: DateTime.fromObject({ year: 2024, month: 1, day: 1 })
      .startOf("day")
      .toJSDate(),
    validTo: DateTime.fromObject({ year: 2024, month: 1, day: 15 })
      .endOf("day")
      .toJSDate(),
  });

  // テスト用の申請中加盟店作成ポイントイベント（集計対象外）
  const pendingMerchantEvent = await generateTestPointEvent({
    merchantId: testMerchant.id,
    pointCategoryId: testPointCategory.id,
    rewardPoint: 150,
    limitPoint: 1500,
    name: "申請中加盟店イベント",
    applicationStatus: PointEventApplicationStatusEnum.PENDING,
    validFrom: DateTime.fromObject({ year: 2024, month: 1, day: 1 })
      .startOf("day")
      .toJSDate(),
    validTo: DateTime.fromObject({ year: 2024, month: 1, day: 30 })
      .endOf("day")
      .toJSDate(),
  });

  // 加盟店イベントの決済データ（成功2件、失敗1件）
  const merchantEventPaymentOrders = await generateTestPaymentOrders(3, () => ({
    userAccountId: testUserAccount.userAccount.id,
  }));
  await generateTestPayments(3, (index) => ({
    merchantId: testMerchant.id,
    pointEventId: merchantEvent.id,
    type: PaymentTypeEnum.POINT_EVENT,
    status: index < 2 ? ProcessStatusEnum.SUCCESS : ProcessStatusEnum.FAILED,
    price: merchantEvent.rewardPoint,
    paymentOrderId: merchantEventPaymentOrders[index].id,
    tranAt: DateTime.fromObject({ year: 2024, month: 1, day: 2 })
      .startOf("day")
      .toJSDate(),
  }));

  // 自治体部門イベントの決済データ（成功3件）
  const providerEventPaymentOrders = await generateTestPaymentOrders(3, () => ({
    userAccountId: testUserAccount.userAccount.id,
  }));
  await generateTestPayments(3, (index) => ({
    pointEventId: providerEvent.id,
    type: PaymentTypeEnum.POINT_EVENT,
    status: ProcessStatusEnum.SUCCESS,
    price: providerEvent.rewardPoint,
    paymentOrderId: providerEventPaymentOrders[index].id,
    tranAt: DateTime.fromObject({ year: 2024, month: 1, day: 2 })
      .startOf("day")
      .toJSDate(),
  }));

  // 申請中加盟店イベントの決済データ（成功だが集計対象外）
  const pendingEventPaymentOrders = await generateTestPaymentOrders(1, () => ({
    userAccountId: testUserAccount.userAccount.id,
  }));
  await generateTestPayments(1, (index) => ({
    merchantId: testMerchant.id,
    pointEventId: pendingMerchantEvent.id,
    type: PaymentTypeEnum.POINT_EVENT,
    status: ProcessStatusEnum.SUCCESS,
    price: pendingMerchantEvent.rewardPoint,
    paymentOrderId: pendingEventPaymentOrders[index].id,
    tranAt: DateTime.fromObject({ year: 2024, month: 1, day: 2 })
      .startOf("day")
      .toJSDate(),
  }));

  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常に加盟店・部門別ポイント発行集計を取得できる", async () => {
    mockCheckCurrentUser(testProviderMemberUser);

    const result =
      await listPointIssuanceSummaryByMerchantDivisionForCsvAction();

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }

    expect(Array.isArray(result.data)).toBe(true);
    expect(result.data.length).toBeGreaterThanOrEqual(2);

    // 自治体部門の集計が含まれることを確認（発行数が多い順なので先頭付近）
    const providerDivisionResult = result.data.find(
      (summary) => summary.providerDivisionName === testProviderDivision.name,
    );
    expect(providerDivisionResult).toBeDefined();
    expect(providerDivisionResult?.issuanceCount).toBe(600); // 200 * 3件
    expect(providerDivisionResult?.sponsor).toBe(testProviderDivision.name);

    // 加盟店の集計が含まれることを確認（失敗した決済は除外）
    const merchantResult = result.data.find(
      (summary) => summary.merchantName === testMerchant.name,
    );
    expect(merchantResult).toBeDefined();
    expect(merchantResult?.issuanceCount).toBe(200); // 100 * 2件（成功分のみ）
    expect(merchantResult?.sponsor).toBe(testMerchant.name);

    // ソート順の確認（発行数の降順）
    for (let i = 0; i < result.data.length - 1; i++) {
      expect(result.data[i].issuanceCount).toBeGreaterThanOrEqual(
        result.data[i + 1].issuanceCount,
      );
    }
  });

  it("自治体メンバー以下の権限ではアクセスできない", async () => {
    mockCheckCurrentUser(testMerchantMemberUser);

    const result =
      await listPointIssuanceSummaryByMerchantDivisionForCsvAction();

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("想定外の成功レスポンスが返されました");
    }

    expect(result.cause).toBeDefined();
    expect(result.cause.title).toBe(
      "加盟店・部門別ポイント発行集計データの取得に失敗しました",
    );
  });
});
