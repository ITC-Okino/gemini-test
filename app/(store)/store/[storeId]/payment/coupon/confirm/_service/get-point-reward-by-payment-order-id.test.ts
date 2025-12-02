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
import { getPointRewardByPaymentOrderId } from "./get-point-reward-by-payment-order-id";

describe("getPointRewardByPaymentOrderId", async () => {
  // テスト用の加盟店を作成
  const testMerchant = await generateTestMerchant();
  // テスト用の店舗を作成
  const testMerchantStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
  });

  // テスト用の店舗担当者を作成
  const testUserWithMerchantStore = await generateTestUserWithMerchantStore({
    merchantStoreId: testMerchantStore.id,
  });

  // テスト用の利用者を作成
  const testUser = await generateTestUserWithAccount();

  // テスト用のポイント商品（クーポン）を作成
  const testPointReward = await generateTestPointReward({
    category: PointRewardCategoryEnum.COUPON,
    validUntil: DateTime.now().plus({ days: 30 }).toJSDate(),
    merchantId: testMerchant.id,
    createdByMerchantId: testMerchant.id,
  });

  // テスト用のポイント商品利用記録を作成
  const testPointRewardUsage = await generateTestPointRewardUsage({
    pointRewardId: testPointReward.id,
    used: false,
  });

  // // テスト用の決済情報を作成
  const testPaymentOrder = await generateTestPaymentOrder({
    userAccountId: testUser.userAccount.id,
  });
  const testPayment = await generateTestPayment({
    type: PaymentTypeEnum.POINT_REWARD,
    status: PaymentStatusEnum.SUCCESS,
    pointRewardId: testPointReward.id,
    pointRewardUsageId: testPointRewardUsage.id,
    paymentOrderId: testPaymentOrder.id,
    userAccountId: testUser.userAccount.id,
  });

  afterAll(() => {
    vi.clearAllMocks();
  });

  it("有効なクーポンの情報を正常に取得できること", async () => {
    mockGetCurrentUser(testUserWithMerchantStore);

    if (!testPayment.paymentOrderId) {
      throw new Error("testPayment.paymentOrderIdが存在しません");
    }

    const result = await getPointRewardByPaymentOrderId({
      paymentOrderId: testPayment.paymentOrderId,
      storeId: testMerchantStore.id,
    });

    expect(result.ok).toBe(true);
    expect(result.data).toMatchObject({
      id: testPayment.id,
      userAccountId: testPayment.userAccountId,
      pointReward: {
        name: testPointReward.name,
        validUntil: testPointReward.validUntil,
        description: testPointReward.description,
        notice: testPointReward.notice,
        createdByMerchantId: testPointReward.createdByMerchantId,
        providerDivision: {
          id: null,
          name: undefined,
        },
        merchant: {
          name: testMerchant.name,
        },
      },
    });
  });

  it("存在しないpaymentOrderIdの場合、エラーを返すこと", async () => {
    mockGetCurrentUser(testUserWithMerchantStore);

    const result = await getPointRewardByPaymentOrderId({
      paymentOrderId: "non-existent-id",
      storeId: testMerchantStore.id,
    });

    expect(result.ok).toBe(false);
    expect(result.error).toBe(
      "無効なQRコードです。クーポンとしてご利用いただけません。",
    );
  });

  it("期限切れのクーポンの場合、エラーを返すこと", async () => {
    // テスト用の期限切れポイント商品を作成
    const expiredPointReward = await generateTestPointReward({
      category: PointRewardCategoryEnum.COUPON,
      validUntil: DateTime.now().minus({ days: 1 }).toJSDate(),
      merchantId: testMerchant.id,
    });

    // テスト用の期限切れポイント商品利用記録を作成
    const expiredPointRewardUsage = await generateTestPointRewardUsage({
      pointRewardId: expiredPointReward.id,
      used: false,
    });

    // テスト用の期限切れ決済情報を作成
    const testPaymentOrder = await generateTestPaymentOrder({
      userAccountId: testUser.userAccount.id,
    });
    const expiredPayment = await generateTestPayment({
      type: PaymentTypeEnum.POINT_REWARD,
      status: PaymentStatusEnum.SUCCESS,
      pointRewardId: expiredPointReward.id,
      pointRewardUsageId: expiredPointRewardUsage.id,
      paymentOrderId: testPaymentOrder.id,
      userAccountId: testUser.userAccount.id,
    });

    if (!expiredPayment.paymentOrderId) {
      throw new Error("expiredPayment.paymentOrderIdが存在しません");
    }

    mockGetCurrentUser(testUserWithMerchantStore);

    const result = await getPointRewardByPaymentOrderId({
      paymentOrderId: expiredPayment.paymentOrderId,
      storeId: testMerchantStore.id,
    });

    expect(result.ok).toBe(false);
    expect(result.error).toBe(
      "クーポンの利用期限が切れているため、ご利用いただけません。",
    );
  });

  it("利用済みのクーポンの場合、エラーを返すこと", async () => {
    // テスト用の利用済みポイント商品を作成
    const usedPointReward = await generateTestPointReward({
      category: PointRewardCategoryEnum.COUPON,
      validUntil: DateTime.now().plus({ days: 30 }).toJSDate(),
      merchantId: testMerchant.id,
    });

    // テスト用の利用済みポイント商品利用記録を作成
    const usedPointRewardUsage = await generateTestPointRewardUsage({
      pointRewardId: usedPointReward.id,
      used: true,
    });

    // テスト用の利用済み決済情報を作成
    const testPaymentOrder = await generateTestPaymentOrder({
      userAccountId: testUser.userAccount.id,
    });
    const usedPayment = await generateTestPayment({
      type: PaymentTypeEnum.POINT_REWARD,
      status: PaymentStatusEnum.SUCCESS,
      pointRewardId: usedPointReward.id,
      pointRewardUsageId: usedPointRewardUsage.id,
      paymentOrderId: testPaymentOrder.id,
      userAccountId: testUser.userAccount.id,
    });

    if (!usedPayment.paymentOrderId) {
      throw new Error("usedPayment.paymentOrderIdが存在しません");
    }

    mockGetCurrentUser(testUserWithMerchantStore);
    const result = await getPointRewardByPaymentOrderId({
      paymentOrderId: usedPayment.paymentOrderId,
      storeId: testMerchantStore.id,
    });

    expect(result.ok).toBe(false);
    expect(result.error).toBe(
      "利用済みのクーポンのため、ご利用いただけません。",
    );
  });

  it("対象店舗が指定されている場合、現在の店舗と一致している必要があること", async () => {
    // テスト用の別の店舗を作成
    const otherMerchantStore = await generateTestMerchantStore({
      merchantId: testMerchant.id,
    });

    // テスト用の利用済みポイント商品を作成
    const targetPointReward = await generateTestPointReward({
      category: PointRewardCategoryEnum.COUPON,
      validUntil: DateTime.now().plus({ days: 30 }).toJSDate(),
      merchantId: testMerchant.id,
      merchantStoreId: otherMerchantStore.id,
    });

    // テスト用のポイント商品利用記録を作成
    const targetPointRewardUsage = await generateTestPointRewardUsage({
      pointRewardId: targetPointReward.id,
      used: false,
    });

    // テスト用の決済情報を作成
    const testPaymentOrder = await generateTestPaymentOrder({
      userAccountId: testUser.userAccount.id,
    });
    const targetPayment = await generateTestPayment({
      type: PaymentTypeEnum.POINT_REWARD,
      status: PaymentStatusEnum.SUCCESS,
      pointRewardId: targetPointReward.id,
      pointRewardUsageId: targetPointRewardUsage.id,
      paymentOrderId: testPaymentOrder.id,
      userAccountId: testUser.userAccount.id,
    });

    mockGetCurrentUser(testUserWithMerchantStore);

    if (!targetPayment.paymentOrderId) {
      throw new Error("targetPayment.paymentOrderIdが存在しません");
    }

    const result = await getPointRewardByPaymentOrderId({
      paymentOrderId: targetPayment.paymentOrderId,
      storeId: testMerchantStore.id,
    });

    expect(result.ok).toBe(false);
    expect(result.error).toBe(
      "お客さまがご提示のクーポンは、この店舗ではご利用いただけません。",
    );
  });

  it("対象店舗が指定されていない場合、対象加盟店が現在の店舗の所属加盟店と一致している必要があること", async () => {
    // テスト用の別の加盟店を作成
    const otherMerchant = await generateTestMerchant();
    // テスト用の利用済みポイント商品を作成
    const targetPointReward = await generateTestPointReward({
      category: PointRewardCategoryEnum.COUPON,
      validUntil: DateTime.now().plus({ days: 30 }).toJSDate(),
      merchantId: otherMerchant.id,
    });

    // テスト用のポイント商品利用記録を作成
    const targetPointRewardUsage = await generateTestPointRewardUsage({
      pointRewardId: targetPointReward.id,
      used: false,
    });

    // テスト用の決済情報を作成
    const testPaymentOrder = await generateTestPaymentOrder({
      userAccountId: testUser.userAccount.id,
    });
    const targetPayment = await generateTestPayment({
      type: PaymentTypeEnum.POINT_REWARD,
      status: PaymentStatusEnum.SUCCESS,
      pointRewardId: targetPointReward.id,
      pointRewardUsageId: targetPointRewardUsage.id,
      paymentOrderId: testPaymentOrder.id,
      userAccountId: testUser.userAccount.id,
    });

    mockGetCurrentUser(testUserWithMerchantStore);

    if (!targetPayment.paymentOrderId) {
      throw new Error("targetPayment.paymentOrderIdが存在しません");
    }

    const result = await getPointRewardByPaymentOrderId({
      paymentOrderId: targetPayment.paymentOrderId,
      storeId: testMerchantStore.id,
    });

    expect(result.ok).toBe(false);
    expect(result.error).toBe(
      "お客さまがご提示のクーポンは、この店舗ではご利用いただけません。",
    );
  });
});
