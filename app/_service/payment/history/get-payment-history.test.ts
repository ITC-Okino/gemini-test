import {
  PaymentTransactionTypeEnum,
  PaymentTypeEnum,
} from "@/db/schema/payment.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestPaymentWithTransactions } from "@/tests/generators/generate-test-payment-with-transaction";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { getPaymentHistory } from "./get-payment-history";

describe("getPaymentHistory", async () => {
  const testUserWithProviderMember = await generateTestUserWithProvider({
    role: "ADMIN",
  });

  const testUserWithAccount = await generateTestUserWithAccount();
  // テスト用の加盟店
  const testMerchant = await generateTestMerchant();

  // テスト用の加盟店の店舗
  const testStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
  });

  // テスト用の取引
  const testPayment = await generateTestPaymentWithTransactions({
    type: PaymentTypeEnum.USE,
    price: 1000,
    transactionLength: 1,
    userAccountId: testUserWithAccount.userAccount.id,
    merchantId: testMerchant.id,
    merchantStoreId: testStore.id,
    transactions: () => ({
      type: PaymentTransactionTypeEnum.VALUE,
      amountUsed: 1000,
      details: {
        merchantName: testMerchant.name,
        merchantStoreName: testStore.name,
        tranAt: new Date(),
        tranNo: "TEST-TRAN-001",
      },
    }),
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("取引履歴の詳細情報を正常に取得できること", async () => {
    await mockCheckCurrentUser(testUserWithProviderMember);

    const result = await getPaymentHistory({
      paymentId: testPayment.id,
    });

    expect(result).toMatchObject({
      id: testPayment.id,
      tranAt: expect.any(Date),
      merchantId: testMerchant.id,
      merchantName: testMerchant.name,
      merchantStoreId: testStore.id,
      merchantStoreName: testStore.name,
      type: PaymentTypeEnum.USE,
      price: 1000,
      userAccountId: testUserWithAccount.userAccount.id,
    });
  });

  it("存在しない取引IDの場合、エラーがスローされること", async () => {
    await mockCheckCurrentUser(testUserWithProviderMember);

    await expect(
      getPaymentHistory({
        paymentId: "non-existent-id",
      }),
    ).rejects.toThrow("Payment not found");
  });

  it("ユーザーが自治体に所属していない場合、エラーがスローされること", async () => {
    await mockCheckCurrentUser(testUserWithAccount);

    await expect(
      getPaymentHistory({
        paymentId: testPayment.id,
      }),
    ).rejects.toThrow();
  });
});
