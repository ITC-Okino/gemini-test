import * as executePayment from "@/core/lib/coupon-system/payment/executor";
import { DateTime } from "@/core/lib/date";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import { db, pointRewardUsage } from "@/db";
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
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { applyPaymentRewardCouponAction } from "./apply-payment-reward-coupon-action";

// テストの前にafterをモック
vi.mock("next/server", () => ({
  after: vi.fn().mockImplementation(async (callback) => {
    // 非同期関数を確実に実行して完了を待つ
    return await callback();
  }),
}));

describe("applyPaymentRewardCouponAction", async () => {
  // テスト用の加盟店データを作成
  const testMerchant = await generateTestMerchant();

  // テスト用の加盟店舗データを作成
  const testMerchantStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
  });

  // テスト用の店舗ユーザーを作成
  const testUserWithMerchantStore = await generateTestUserWithMerchantStore({
    merchantStoreId: testMerchantStore.id,
  });

  afterAll(() => {
    vi.resetAllMocks();
  });

  it("クーポンを正常に利用できること", async () => {
    mockGetCurrentUser(testUserWithMerchantStore);

    // テスト用のユーザーを作成
    const testUserWithAccount = await generateTestUserWithAccount();
    const testUserAccount = testUserWithAccount.userAccount;

    // テスト用のポイント交換特典を作成
    const testPointCouponReward = await generateTestPointReward({
      category: PointRewardCategoryEnum.COUPON,
      merchantId: testMerchant.id,
      merchantStoreId: testMerchantStore.id,
      requiredPoint: 100,
    });

    // テスト用のクーポン利用情報を作成
    const testUsage = await generateTestPointRewardUsage({
      pointRewardId: testPointCouponReward.id,
      used: false,
    });

    // テスト用のポイント交換特典の決済情報を作成
    const testPaymentOrder = await generateTestPaymentOrder({
      userAccountId: testUserAccount.id,
    });
    const testPointPayment = await generateTestPayment({
      type: PaymentTypeEnum.POINT_REWARD,
      status: PaymentStatusEnum.SUCCESS,
      userAccountId: testUserAccount.id,
      pointRewardId: testPointCouponReward.id,
      pointRewardUsageId: testUsage.id,
      paymentOrderId: testPaymentOrder.id,
    });

    // クーポンを利用
    const result = await applyPaymentRewardCouponAction({
      storeId: testMerchantStore.id,
      paymentId: testPointPayment.id,
      paymentOrderId: testPaymentOrder.id,
      userId: testUserAccount.id,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.data).toEqual({
      id: testUsage.id,
    });

    // クーポン利用情報が更新されていることを確認
    const usage = await db
      .select()
      .from(pointRewardUsage)
      .where(eq(pointRewardUsage.id, testUsage.id))
      .get();

    expect(usage).toMatchObject({
      id: testUsage.id,
      used: true,
      name: testUserAccount.name,
      pointRewardId: testPointCouponReward.id,
    });
  });

  it("クーポンの有効期限が切れている場合、エラーが返されること", async () => {
    mockGetCurrentUser(testUserWithMerchantStore);

    const testUserWithAccount = await generateTestUserWithAccount();
    const testUserAccount = testUserWithAccount.userAccount;

    // 有効期限切れのポイント交換特典を作成
    const expiredPointCouponReward = await generateTestPointReward({
      category: PointRewardCategoryEnum.COUPON,
      validUntil: DateTime.now().minus({ days: 1 }).toJSDate(),
      merchantId: testMerchant.id,
      merchantStoreId: testMerchantStore.id,
    });

    // テスト用のクーポン利用情報を作成
    const testUsage = await generateTestPointRewardUsage({
      pointRewardId: expiredPointCouponReward.id,
      used: false,
    });

    // テスト用のポイント交換特典の決済情報を作成
    const testPaymentOrder = await generateTestPaymentOrder({
      userAccountId: testUserAccount.id,
    });
    const testPointPayment = await generateTestPayment({
      type: PaymentTypeEnum.POINT_REWARD,
      status: PaymentStatusEnum.SUCCESS,
      userAccountId: testUserAccount.id,
      pointRewardId: expiredPointCouponReward.id,
      pointRewardUsageId: testUsage.id,
      paymentOrderId: testPaymentOrder.id,
    });

    const result = await applyPaymentRewardCouponAction({
      storeId: testMerchantStore.id,
      paymentId: testPointPayment.id,
      paymentOrderId: testPaymentOrder.id,
      userId: testUserAccount.id,
    });

    expect(result).toEqual({
      ok: false,
      cause: {
        title: "クーポンの有効期限が切れています。",
        description: errorMessages.SERVER_RESPONSE_ERROR,
      },
    });
  });

  it("利用可能な店舗ではない場合、エラーが返却されること", async () => {
    mockGetCurrentUser(testUserWithMerchantStore);

    // テスト用のユーザーを作成
    const testUserWithAccount = await generateTestUserWithAccount();
    const testUserAccount = testUserWithAccount.userAccount;

    // 不正な店舗を生成
    const invalidMerchantStore = await generateTestMerchantStore({
      merchantId: testMerchant.id,
      published: true,
    });

    // テスト用のポイント交換特典を作成
    const testPointCouponReward = await generateTestPointReward({
      category: PointRewardCategoryEnum.COUPON,
      merchantId: testMerchant.id,
      merchantStoreId: invalidMerchantStore.id,
      requiredPoint: 100,
    });

    // テスト用のクーポン利用情報を作成
    const testUsage = await generateTestPointRewardUsage({
      pointRewardId: testPointCouponReward.id,
      used: false,
    });

    // テスト用のポイント交換特典の決済情報を作成
    const testPaymentOrder = await generateTestPaymentOrder({
      userAccountId: testUserAccount.id,
    });
    const testPointPayment = await generateTestPayment({
      type: PaymentTypeEnum.POINT_REWARD,
      status: PaymentStatusEnum.SUCCESS,
      userAccountId: testUserAccount.id,
      pointRewardId: testPointCouponReward.id,
      pointRewardUsageId: testUsage.id,
      paymentOrderId: testPaymentOrder.id,
    });

    // クーポンを利用
    const result = await applyPaymentRewardCouponAction({
      storeId: testMerchantStore.id,
      paymentId: testPointPayment.id,
      paymentOrderId: testPaymentOrder.id,
      userId: testUserAccount.id,
    });

    expect(result).toEqual({
      ok: false,
      cause: {
        title: "決済情報が存在しません。",
        description: errorMessages.SERVER_RESPONSE_ERROR,
      },
    });
  });

  it("利用済みのクーポンを利用しようとした場合、エラーが返却されること", async () => {
    mockGetCurrentUser(testUserWithMerchantStore);

    const testUserWithAccount = await generateTestUserWithAccount();
    const testUserAccount = testUserWithAccount.userAccount;

    // テスト用のポイント交換特典を作成
    const testPointCouponReward = await generateTestPointReward({
      category: PointRewardCategoryEnum.COUPON,
      merchantId: testMerchant.id,
      merchantStoreId: testMerchantStore.id,
      requiredPoint: 100,
    });

    // テスト用のクーポン利用情報を作成（利用済み）
    const testUsage = await generateTestPointRewardUsage({
      pointRewardId: testPointCouponReward.id,
      used: true,
    });

    // テスト用のポイント交換特典の決済情報を作成
    const testPaymentOrder = await generateTestPaymentOrder({
      userAccountId: testUserAccount.id,
    });
    const testPointPayment = await generateTestPayment({
      type: PaymentTypeEnum.POINT_REWARD,
      status: PaymentStatusEnum.SUCCESS,
      userAccountId: testUserAccount.id,
      pointRewardId: testPointCouponReward.id,
      pointRewardUsageId: testUsage.id,
      paymentOrderId: testPaymentOrder.id,
    });

    // クーポンを利用
    const result = await applyPaymentRewardCouponAction({
      storeId: testMerchantStore.id,
      paymentId: testPointPayment.id,
      paymentOrderId: testPaymentOrder.id,
      userId: testUserAccount.id,
    });

    expect(result).toEqual({
      ok: false,
      cause: {
        title: "決済情報が存在しません。",
        description: errorMessages.SERVER_RESPONSE_ERROR,
      },
    });
  });

  it("決済の実行に失敗した場合、エラーが返されること", async () => {
    mockGetCurrentUser(testUserWithMerchantStore);

    const testUserWithAccount = await generateTestUserWithAccount();
    const testUserAccount = testUserWithAccount.userAccount;

    // テスト用のポイント交換特典を作成
    const testPointCouponReward = await generateTestPointReward({
      category: PointRewardCategoryEnum.COUPON,
      merchantId: testMerchant.id,
      merchantStoreId: testMerchantStore.id,
      requiredPoint: 100,
    });

    // テスト用のクーポン利用情報を作成
    const testUsage = await generateTestPointRewardUsage({
      pointRewardId: testPointCouponReward.id,
      used: false,
    });

    // テスト用のポイント交換特典の決済情報を作成
    const testPaymentOrder = await generateTestPaymentOrder({
      userAccountId: testUserAccount.id,
    });
    const testPointPayment = await generateTestPayment({
      type: PaymentTypeEnum.POINT_REWARD,
      status: PaymentStatusEnum.SUCCESS,
      userAccountId: testUserAccount.id,
      pointRewardId: testPointCouponReward.id,
      pointRewardUsageId: testUsage.id,
      paymentOrderId: testPaymentOrder.id,
    });

    // executePaymentをモックしてエラーを発生させる
    vi.spyOn(executePayment, "executePayment").mockRejectedValueOnce(
      new Error("クーポンの利用に失敗しました。"),
    );

    // クーポンを利用
    const result = await applyPaymentRewardCouponAction({
      storeId: testMerchantStore.id,
      paymentId: testPointPayment.id,
      paymentOrderId: testPaymentOrder.id,
      userId: testUserAccount.id,
    });

    expect(result).toEqual({
      ok: false,
      cause: {
        title: "クーポンの利用に失敗しました。",
        description: errorMessages.SERVER_RESPONSE_ERROR,
      },
    });
  });
});
