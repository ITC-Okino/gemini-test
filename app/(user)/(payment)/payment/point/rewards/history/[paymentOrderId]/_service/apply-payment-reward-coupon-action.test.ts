import mockCheckUserWithAccount from "@/app/(user)/_service/provider/mock/mock-check-user-with-account";
import { createPaymentOrder } from "@/core/lib/coupon-system/payment/order";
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
  // テスト用の利用者アカウントを作成
  const testUserWithAccount = await generateTestUserWithAccount();

  // テスト用の加盟店を作成
  const testMerchant = await generateTestMerchant();

  // テスト用の利用店舗を作成
  const testMerchantStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
  });

  afterAll(() => {
    vi.clearAllMocks();
  });

  it("クーポンを正常に利用できること", async () => {
    // テスト用のポイント交換特典を作成
    const testPointCouponReward = await generateTestPointReward({
      category: PointRewardCategoryEnum.COUPON,
      merchantId: testMerchant.id,
    });

    // テスト用のクーポン利用情報を作成
    const testUsage = await generateTestPointRewardUsage({
      pointRewardId: testPointCouponReward.id,

      used: false,
    });

    mockCheckUserWithAccount(testUserWithAccount);

    // テスト用のポイント交換特典の決済情報を作成
    const paymentOrder = await generateTestPaymentOrder({
      userAccountId: testUserWithAccount.userAccount.id,
    });

    await generateTestPayment({
      type: PaymentTypeEnum.POINT_REWARD,
      status: PaymentStatusEnum.SUCCESS,
      userAccountId: testUserWithAccount.userAccount.id,
      pointRewardId: testPointCouponReward.id,
      pointRewardUsageId: testUsage.id,
      paymentOrderId: paymentOrder.id,
    });

    // クーポンを利用
    const result = await applyPaymentRewardCouponAction({
      paymentOrderId: paymentOrder.id,
      storeId: testMerchantStore.id,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    // クーポン利用情報が更新されていることを確認
    const usage = await db
      .select()
      .from(pointRewardUsage)
      .where(eq(pointRewardUsage.pointRewardId, testPointCouponReward.id))
      .get();

    expect(usage).toMatchObject({
      id: testUsage.id,
      used: true,
      usedAt: expect.any(Date),
      name: testUserWithAccount.userAccount.name,
      pointRewardId: testPointCouponReward.id,
      merchantStoreName: testMerchantStore.name,
    });
  });

  it("クーポンの有効期限が切れている場合、エラーが返されること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // 有効期限切れのポイント交換特典を作成
    const expiredPointCouponReward = await generateTestPointReward({
      category: PointRewardCategoryEnum.COUPON,
      validUntil: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1日前
      merchantId: testMerchant.id,
    });

    // テスト用のクーポン利用情報を作成
    const testUsage = await generateTestPointRewardUsage({
      pointRewardId: expiredPointCouponReward.id,
      used: false,
    });

    // テスト用のポイント交換特典の決済情報を作成
    const paymentOrder = await createPaymentOrder({
      userAccountId: testUserWithAccount.userAccount.id,
    });

    await generateTestPayment({
      type: PaymentTypeEnum.POINT_REWARD,
      status: PaymentStatusEnum.SUCCESS,
      userAccountId: testUserWithAccount.userAccount.id,
      pointRewardId: expiredPointCouponReward.id,
      pointRewardUsageId: testUsage.id,
      paymentOrderId: paymentOrder.id,
    });

    const result = await applyPaymentRewardCouponAction({
      paymentOrderId: paymentOrder.id,
      storeId: testMerchantStore.id,
    });

    expect(result).toEqual({
      ok: false,
      cause: {
        title: "クーポンの有効期限が切れています。",
        description:
          "データの送信がエラーとなりました。しばらく待ってから再度お試しください。",
      },
    });
  });

  it("クーポンが利用済みの場合、エラーが返されること", async () => {
    // テスト用のポイント交換特典を作成
    const testPointCouponReward = await generateTestPointReward({
      category: PointRewardCategoryEnum.COUPON,
      merchantId: testMerchant.id,
    });

    // テスト用のクーポン利用情報を作成
    const testUsage = await generateTestPointRewardUsage({
      pointRewardId: testPointCouponReward.id,
      used: true,
    });

    mockCheckUserWithAccount(testUserWithAccount);

    // テスト用のポイント交換特典の決済情報を作成
    const paymentOrder = await generateTestPaymentOrder({
      userAccountId: testUserWithAccount.userAccount.id,
    });
    await generateTestPayment({
      type: PaymentTypeEnum.POINT_REWARD,
      status: PaymentStatusEnum.SUCCESS,
      userAccountId: testUserWithAccount.userAccount.id,
      pointRewardId: testPointCouponReward.id,
      pointRewardUsageId: testUsage.id,
      paymentOrderId: paymentOrder.id,
    });

    // クーポンを利用
    const result = await applyPaymentRewardCouponAction({
      paymentOrderId: paymentOrder.id,
      storeId: testMerchantStore.id,
    });

    expect(result).toEqual({
      ok: false,
      cause: {
        title: "利用済みのクーポンです。",
        description:
          "データの送信がエラーとなりました。しばらく待ってから再度お試しください。",
      },
    });
  });

  it("決済情報が存在しない場合、エラーが返されること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    const result = await applyPaymentRewardCouponAction({
      paymentOrderId: "non-existent-payment-order-id",
      storeId: testMerchantStore.id,
    });

    expect(result).toEqual({
      ok: false,
      cause: {
        title: "決済情報が存在しません。",
        description:
          "データの送信がエラーとなりました。しばらく待ってから再度お試しください。",
      },
    });
  });

  it("クーポン利用情報が存在しない場合、エラーが返されること", async () => {
    // テスト用のポイント交換特典を作成
    const testPointCouponReward = await generateTestPointReward({
      category: PointRewardCategoryEnum.COUPON,
      merchantId: testMerchant.id,
    });

    // テスト用のポイント交換特典の決済情報を作成（利用情報なし）
    const paymentOrder = await generateTestPaymentOrder({
      userAccountId: testUserWithAccount.userAccount.id,
    });

    await generateTestPayment({
      type: PaymentTypeEnum.POINT_REWARD,
      status: PaymentStatusEnum.SUCCESS,
      userAccountId: testUserWithAccount.userAccount.id,
      pointRewardId: testPointCouponReward.id,
      paymentOrderId: paymentOrder.id,
    });

    mockCheckUserWithAccount(testUserWithAccount);

    const result = await applyPaymentRewardCouponAction({
      paymentOrderId: paymentOrder.id,
      storeId: testMerchantStore.id,
    });

    expect(result).toEqual({
      ok: false,
      cause: {
        title: "決済情報が存在しません。",
        description:
          "データの送信がエラーとなりました。しばらく待ってから再度お試しください。",
      },
    });
  });
});
