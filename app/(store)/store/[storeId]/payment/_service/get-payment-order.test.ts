import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestPayment } from "@/tests/generators/generate-test-payment";
import { generateTestPaymentOrder } from "@/tests/generators/generate-test-payment-order";
import { generateTestPaymentOrderToken } from "@/tests/generators/generate-test-payment-order-token";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { generateTestUserWithMerchantStore } from "@/tests/generators/generate-test-user-with-merchant-store";
import mockGetCurrentUser from "@/tests/mocks/mock-get-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { getPaymentOrder } from "./get-payment-order";

describe("getPaymentOrder", async () => {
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

  // テスト用の利用者アカウントを作成
  const testUserWithAccount = await generateTestUserWithAccount();
  const testUserAccount = testUserWithAccount.userAccount;

  afterAll(() => {
    vi.clearAllMocks();
  });

  it("未決済のpaymentOrderを正常に取得できること", async () => {
    mockGetCurrentUser(testUserWithMerchantStore);

    const paymentOrder = await generateTestPaymentOrder({
      userAccountId: testUserAccount.id,
    });

    const paymentOrderToken = await generateTestPaymentOrderToken({
      paymentOrderId: paymentOrder.id,
      shouldUsePoint: false,
    });

    const result = await getPaymentOrder({
      storeId: testMerchantStore.id,
      cardToken: paymentOrderToken.cardToken,
    });

    expect(result.data).toBeDefined();
    expect(result.data).toMatchObject({
      id: paymentOrder.id,
      payment: null,
      paymentOrderToken: {
        id: paymentOrderToken.id,
        shouldUsePoint: false,
        payment: null,
      },
      userAccount: {
        id: testUserAccount.id,
        cancelScheduledDate: null,
      },
    });
    expect(result.isPaid).toBe(false);
    expect(result.isExpired).toBe(false);
  });

  it("決済済みのpaymentOrderを正常に取得できること", async () => {
    mockGetCurrentUser(testUserWithMerchantStore);

    const paymentOrder = await generateTestPaymentOrder({
      userAccountId: testUserAccount.id,
    });

    const paymentOrderToken = await generateTestPaymentOrderToken({
      paymentOrderId: paymentOrder.id,
      shouldUsePoint: false,
    });

    const payment = await generateTestPayment({
      type: "USE",
      methodType: "MPM",
      userAccountId: testUserAccount.id,
      paymentOrderId: paymentOrder.id,
    });

    const result = await getPaymentOrder({
      storeId: testMerchantStore.id,
      cardToken: paymentOrderToken.cardToken,
    });

    expect(result.data).toBeDefined();
    expect(result.data?.payment).toMatchObject({
      id: payment.id,
    });
    expect(result.isPaid).toBe(true);
  });

  it("有効期限切れのpaymentOrderの場合、isExpiredがtrueを返すこと", async () => {
    mockGetCurrentUser(testUserWithMerchantStore);

    const paymentOrder = await generateTestPaymentOrder({
      userAccountId: testUserAccount.id,
      createdAt: new Date(Date.now() - 30 * 60 * 1000), // 実行時の30分前の日付
    });

    const paymentOrderToken = await generateTestPaymentOrderToken({
      paymentOrderId: paymentOrder.id,
      shouldUsePoint: false,
    });

    const result = await getPaymentOrder({
      storeId: testMerchantStore.id,
      cardToken: paymentOrderToken.cardToken,
    });

    expect(result.isExpired).toBe(true);
  });

  it("paymentOrder が存在しない場合、nullを返すこと", async () => {
    mockGetCurrentUser(testUserWithMerchantStore);

    const result = await getPaymentOrder({
      storeId: testMerchantStore.id,
      cardToken: "not-exist-token",
    });

    expect(result.data).toBeNull();
    expect(result.isPaid).toBe(false);
    expect(result.isExpired).toBe(false);
  });
});
