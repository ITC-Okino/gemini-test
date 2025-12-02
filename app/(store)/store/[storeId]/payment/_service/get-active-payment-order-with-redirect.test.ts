import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestPaymentOrder } from "@/tests/generators/generate-test-payment-order";
import { generateTestPaymentOrderToken } from "@/tests/generators/generate-test-payment-order-token";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { generateTestUserWithMerchantStore } from "@/tests/generators/generate-test-user-with-merchant-store";
import mockGetCurrentUser from "@/tests/mocks/mock-get-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { getActivePaymentOrderWithRedirect } from "./get-active-payment-order-with-redirect";

vi.mock("next/navigation", () => ({
  redirect: vi.fn().mockImplementation((url: string) => url),
}));

describe("getActivePaymentOrderWithRedirect", async () => {
  const testMerchant = await generateTestMerchant();
  const testMerchantStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
  });

  const testUserWithMerchantStore = await generateTestUserWithMerchantStore({
    merchantStoreId: testMerchantStore.id,
  });

  const testUserWithAccount = await generateTestUserWithAccount();
  const testUserAccount = testUserWithAccount.userAccount;

  afterAll(() => {
    vi.clearAllMocks();
  });

  it("有効なPaymentOrderが返却される", async () => {
    mockGetCurrentUser(testUserWithMerchantStore);

    const paymentOrder = await generateTestPaymentOrder({
      userAccountId: testUserAccount.id,
    });

    const paymentOrderToken = await generateTestPaymentOrderToken({
      paymentOrderId: paymentOrder.id,
      shouldUsePoint: false,
    });

    const result = await getActivePaymentOrderWithRedirect({
      type: "charge",
      storeId: testMerchantStore.id,
      cardToken: paymentOrderToken.cardToken,
    });

    expect(result).toMatchObject({
      id: paymentOrder.id,
    });
  });

  it("無効なPaymentOrderの場合はリダイレクトする", async () => {
    mockGetCurrentUser(testUserWithMerchantStore);

    const paymentOrder = await generateTestPaymentOrder({
      userAccountId: testUserAccount.id,
      createdAt: new Date(Date.now() - 30 * 60 * 1000), // 30分後にする
    });

    const paymentOrderToken = await generateTestPaymentOrderToken({
      paymentOrderId: paymentOrder.id,
      shouldUsePoint: false,
    });

    const result = await getActivePaymentOrderWithRedirect({
      type: "charge",
      storeId: testMerchantStore.id,
      cardToken: paymentOrderToken.cardToken,
    });

    expect(result).toBe(
      `/store/${testMerchantStore.id}/payment/charge/inactive`,
    );
  });
});
