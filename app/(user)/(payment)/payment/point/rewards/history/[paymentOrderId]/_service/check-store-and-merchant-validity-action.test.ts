import mockCheckUserWithAccount from "@/app/(user)/_service/provider/mock/mock-check-user-with-account";
import {
  ActiveStatusEnum,
  PaymentStatusEnum,
  PaymentTypeEnum,
} from "@/db/enum";
import { PointRewardCategoryEnum } from "@/db/schema/point.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestPayment } from "@/tests/generators/generate-test-payment";
import { generateTestPaymentOrder } from "@/tests/generators/generate-test-payment-order";
import { generateTestPointReward } from "@/tests/generators/generate-test-point-reward";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { afterAll, describe, expect, it, vi } from "vitest";
import { checkStoreAndMerchantValidityAction } from "./check-store-and-merchant-validity-action";

describe("checkStoreAndMerchantValidityAction", async () => {
  // テスト用の利用者アカウントを作成
  const testUserWithAccount = await generateTestUserWithAccount();

  afterAll(() => {
    vi.clearAllMocks();
  });

  it("加盟店と店舗が有効な場合、isValidがtrueで返却されること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // テスト用の加盟店を作成
    const testMerchant = await generateTestMerchant({
      status: ActiveStatusEnum.ACTIVE,
    });

    // テスト用の店舗を作成
    const testStore = await generateTestMerchantStore({
      merchantId: testMerchant.id,
      status: ActiveStatusEnum.ACTIVE,
      published: true,
    });

    // テスト用のポイント特典を作成
    const testPointReward = await generateTestPointReward({
      category: PointRewardCategoryEnum.COUPON,
      merchantId: testMerchant.id,
      merchantStoreId: testStore.id,
    });

    // テスト用の決済情報を作成
    const paymentOrder = await generateTestPaymentOrder({
      userAccountId: testUserWithAccount.userAccount.id,
    });

    const testPayment = await generateTestPayment({
      type: PaymentTypeEnum.POINT_REWARD,
      status: PaymentStatusEnum.SUCCESS,
      userAccountId: testUserWithAccount.userAccount.id,
      pointRewardId: testPointReward.id,
      paymentOrderId: paymentOrder.id,
    });
    if (!testPayment.paymentOrderId) {
      throw new Error("paymentOrder.id is null");
    }

    const result = await checkStoreAndMerchantValidityAction(
      testPayment.paymentOrderId,
    );

    expect(result).toEqual({
      ok: true,
      isValid: true,
    });
  });

  it("店舗が指定されていない場合（すべての店舗が対象）、isValidがtrueで返却されること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // テスト用の加盟店を作成
    const testMerchant = await generateTestMerchant({
      status: ActiveStatusEnum.ACTIVE,
    });

    // テスト用のポイント特典を作成（店舗指定なし）
    const testPointReward = await generateTestPointReward({
      category: PointRewardCategoryEnum.COUPON,
      merchantId: testMerchant.id,
      // merchantStoreIdを指定しない
    });

    // テスト用の決済情報を作成
    const paymentOrder = await generateTestPaymentOrder({
      userAccountId: testUserWithAccount.userAccount.id,
    });

    const testPayment = await generateTestPayment({
      type: PaymentTypeEnum.POINT_REWARD,
      status: PaymentStatusEnum.SUCCESS,
      userAccountId: testUserWithAccount.userAccount.id,
      pointRewardId: testPointReward.id,
      paymentOrderId: paymentOrder.id,
    });
    if (!testPayment.paymentOrderId) {
      throw new Error("paymentOrder.id is null");
    }

    const result = await checkStoreAndMerchantValidityAction(
      testPayment.paymentOrderId,
    );

    expect(result).toEqual({
      ok: true,
      isValid: true,
    });
  });

  it("加盟店が無効な場合、isValidがfalseで返却されること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // テスト用の加盟店を作成（無効状態）
    const testMerchant = await generateTestMerchant({
      status: ActiveStatusEnum.INACTIVE,
    });

    // テスト用のポイント特典を作成
    const testPointReward = await generateTestPointReward({
      category: PointRewardCategoryEnum.COUPON,
      merchantId: testMerchant.id,
    });

    // テスト用の決済情報を作成
    const paymentOrder = await generateTestPaymentOrder({
      userAccountId: testUserWithAccount.userAccount.id,
    });
    const testPayment = await generateTestPayment({
      type: PaymentTypeEnum.POINT_REWARD,
      status: PaymentStatusEnum.SUCCESS,
      userAccountId: testUserWithAccount.userAccount.id,
      pointRewardId: testPointReward.id,
      paymentOrderId: paymentOrder.id,
    });
    if (!testPayment.paymentOrderId) {
      throw new Error("paymentOrder.id is null");
    }

    const result = await checkStoreAndMerchantValidityAction(
      testPayment.paymentOrderId,
    );

    expect(result).toEqual({
      ok: true,
      isValid: false,
    });
  });

  it("店舗が無効な場合、isValidがfalseで返却されること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // テスト用の加盟店を作成
    const testMerchant = await generateTestMerchant({
      status: ActiveStatusEnum.ACTIVE,
    });

    // テスト用の店舗を作成（無効状態）
    const testStore = await generateTestMerchantStore({
      merchantId: testMerchant.id,
      status: ActiveStatusEnum.INACTIVE,
      published: true,
    });

    // テスト用のポイント特典を作成
    const testPointReward = await generateTestPointReward({
      category: PointRewardCategoryEnum.COUPON,
      merchantId: testMerchant.id,
      merchantStoreId: testStore.id,
    });

    // テスト用の決済情報を作成
    const paymentOrder = await generateTestPaymentOrder({
      userAccountId: testUserWithAccount.userAccount.id,
    });
    const testPayment = await generateTestPayment({
      type: PaymentTypeEnum.POINT_REWARD,
      status: PaymentStatusEnum.SUCCESS,
      userAccountId: testUserWithAccount.userAccount.id,
      pointRewardId: testPointReward.id,
      paymentOrderId: paymentOrder.id,
    });
    if (!testPayment.paymentOrderId) {
      throw new Error("paymentOrder.id is null");
    }

    const result = await checkStoreAndMerchantValidityAction(
      testPayment.paymentOrderId,
    );

    expect(result).toEqual({
      ok: true,
      isValid: false,
    });
  });

  it("店舗が非公開の場合、isValidがfalseで返却されること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // テスト用の加盟店を作成
    const testMerchant = await generateTestMerchant({
      status: ActiveStatusEnum.ACTIVE,
    });

    // テスト用の店舗を作成（非公開状態）
    const testStore = await generateTestMerchantStore({
      merchantId: testMerchant.id,
      status: ActiveStatusEnum.ACTIVE,
      published: false,
    });

    // テスト用のポイント特典を作成
    const testPointReward = await generateTestPointReward({
      category: PointRewardCategoryEnum.COUPON,
      merchantId: testMerchant.id,
      merchantStoreId: testStore.id,
    });

    // テスト用の決済情報を作成
    const paymentOrder = await generateTestPaymentOrder({
      userAccountId: testUserWithAccount.userAccount.id,
    });
    const testPayment = await generateTestPayment({
      type: PaymentTypeEnum.POINT_REWARD,
      status: PaymentStatusEnum.SUCCESS,
      userAccountId: testUserWithAccount.userAccount.id,
      pointRewardId: testPointReward.id,
      paymentOrderId: paymentOrder.id,
    });
    if (!testPayment.paymentOrderId) {
      throw new Error("paymentOrder.id is null");
    }

    const result = await checkStoreAndMerchantValidityAction(
      testPayment.paymentOrderId,
    );

    expect(result).toEqual({
      ok: true,
      isValid: false,
    });
  });

  it("未ログインの場合、エラーが返却されること", async () => {
    mockCheckUserWithAccount(null);

    const result = await checkStoreAndMerchantValidityAction("invalid-id");

    expect(result).toEqual({
      ok: false,
      cause: {
        title: "店舗・加盟店の有効性チェックに失敗しました",
      },
    });
  });
});
