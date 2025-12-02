import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestPaymentOrder } from "@/tests/generators/generate-test-payment-order";
import { generateTestPaymentOrderToken } from "@/tests/generators/generate-test-payment-order-token";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { generateTestUserWithMerchantStore } from "@/tests/generators/generate-test-user-with-merchant-store";
import mockGetCurrentUser from "@/tests/mocks/mock-get-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { getPaymentOrderAction } from "./get-payment-order-action";

describe("getPaymentOrderAction", async () => {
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

  it("店舗担当者が自店舗の決済情報を正常に取得できること", async () => {
    mockGetCurrentUser(testUserWithMerchantStore);

    const paymentOrder = await generateTestPaymentOrder({
      userAccountId: testUserAccount.id,
    });

    const paymentOrderToken = await generateTestPaymentOrderToken({
      paymentOrderId: paymentOrder.id,
      shouldUsePoint: false,
    });

    const result = await getPaymentOrderAction({
      storeId: testMerchantStore.id,
      cardToken: paymentOrderToken.cardToken,
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.data).toMatchObject({
        id: paymentOrder.id,
        createdAt: expect.any(Date),
        payment: null,
        paymentOrderToken: {
          id: paymentOrderToken.id,
          payment: null,
          shouldUsePoint: false,
        },
        userAccount: {
          id: testUserAccount.id,
        },
      });
      expect(result.data.isExpired).toBe(false);
      expect(result.data.isPaid).toBe(false);
    }
  });

  it("店舗担当者が他店舗の決済情報を取得しようとした場合、エラーが返却されること", async () => {
    mockGetCurrentUser(testUserWithMerchantStore);

    const anotherMerchantStore = await generateTestMerchantStore({
      merchantId: testMerchant.id,
    });

    const paymentOrder = await generateTestPaymentOrder({
      userAccountId: testUserAccount.id,
    });

    const paymentOrderToken = await generateTestPaymentOrderToken({
      paymentOrderId: paymentOrder.id,
      shouldUsePoint: false,
    });

    const result = await getPaymentOrderAction({
      storeId: anotherMerchantStore.id,
      cardToken: paymentOrderToken.cardToken,
    });

    expect(result.ok).toBe(false);
  });
});
