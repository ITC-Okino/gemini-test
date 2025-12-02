import { DateTime } from "@/core/lib/date";
import { PaymentStatusEnum, PaymentTypeEnum } from "@/db/enum";
import { PointRewardCategoryEnum } from "@/db/schema/point.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestPayment } from "@/tests/generators/generate-test-payment";
import { generateTestPaymentOrder } from "@/tests/generators/generate-test-payment-order";
import { generateTestPointReward } from "@/tests/generators/generate-test-point-reward";
import { generateTestPointRewardUsage } from "@/tests/generators/generate-test-point-reward-usage";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { generateTestUserWithMerchantStore } from "@/tests/generators/generate-test-user-with-merchant-store";
import mockGetCurrentUser from "@/tests/mocks/mock-get-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { listPointRewardUsageHistory } from "./list-point-reward-history";

describe("listPointRewardUsageHistory", async () => {
  // テスト用のユーザーを作成
  const testUser = await generateTestUserWithAccount();

  // テスト用のデータを作成
  const testMerchant = await generateTestMerchant();
  const testMerchantStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
  });

  // テスト用の店舗ユーザーを作成
  const testUserWithMerchantStore = await generateTestUserWithMerchantStore({
    merchantStoreId: testMerchantStore.id,
  });

  // テスト用のポイント交換商品を作成
  const testPointReward = await generateTestPointReward({
    merchantId: testMerchant.id,
    category: PointRewardCategoryEnum.COUPON,
  });

  // テスト用のポイント交換商品利用履歴データを作成
  const testPointRewardUsage = await generateTestPointRewardUsage({
    pointRewardId: testPointReward.id,
    used: true,
    usedAt: DateTime.now().toJSDate(),
  });

  // テスト用のポイント交換商品利用決済データを作成
  const paymentOrder = await generateTestPaymentOrder({
    userAccountId: testUser.userAccount.id,
  });
  await generateTestPayment({
    type: PaymentTypeEnum.POINT_REWARD_USE,
    status: PaymentStatusEnum.SUCCESS,
    merchantId: testMerchant.id,
    merchantStoreId: testMerchantStore.id,
    pointRewardId: testPointReward.id,
    pointRewardUsageId: testPointRewardUsage.id,
    paymentOrderId: paymentOrder.id,
  });

  const todayFilter = {
    from: DateTime.now().startOf("day").toJSDate(),
    to: DateTime.now().endOf("day").toJSDate(),
  };

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("店舗担当者が自店舗のポイント交換商品利用履歴一覧を正常に取得できること", async () => {
    mockGetCurrentUser(testUserWithMerchantStore);

    const result = await listPointRewardUsageHistory({
      storeId: testMerchantStore.id,
      filter: todayFilter,
    });

    expect(result.length).toBeGreaterThanOrEqual(1);
    expect(result[0]).toMatchObject({
      id: testPointRewardUsage.id,
      usedAt: testPointRewardUsage.usedAt,
      name: testPointRewardUsage.name,
    });
  });

  it("決済期間を指定してポイント交換商品利用履歴一覧を取得できること", async () => {
    mockGetCurrentUser(testUserWithMerchantStore);

    const result = await listPointRewardUsageHistory({
      storeId: testMerchantStore.id,
      filter: {
        from: DateTime.now().minus({ days: 1 }).toJSDate(), // 1日前
        to: DateTime.now().plus({ days: 1 }).toJSDate(), // 1日後
      },
    });

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(testPointRewardUsage.id);
  });

  it("店舗担当者が他店舗のポイント交換商品利用履歴一覧を取得しようとした場合、エラーがスローされること", async () => {
    mockGetCurrentUser(testUserWithMerchantStore);

    // 他店舗の店舗データを作成
    const anotherMerchantStore = await generateTestMerchantStore({
      merchantId: testMerchant.id,
    });

    await expect(
      listPointRewardUsageHistory({
        storeId: anotherMerchantStore.id,
        filter: todayFilter,
      }),
    ).rejects.toThrow();
  });

  it("成功ステータス以外の決済は取得されないこと", async () => {
    mockGetCurrentUser(testUserWithMerchantStore);

    // 失敗ステータスの決済を作成
    await generateTestPayment({
      type: PaymentTypeEnum.POINT_REWARD_USE,
      status: PaymentStatusEnum.FAILED,
      merchantId: testMerchant.id,
      merchantStoreId: testMerchantStore.id,
      pointRewardId: testPointReward.id,
    });

    const result = await listPointRewardUsageHistory({
      storeId: testMerchantStore.id,
      filter: todayFilter,
    });

    // 成功ステータスの決済のみが取得されること
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(testPointRewardUsage.id);
  });
});
