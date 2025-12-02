import mockCheckUserWithAccount from "@/app/(user)/_service/provider/mock/mock-check-user-with-account";
import { calcPaymentTotalValue } from "@/core/lib/coupon-system/payment/total-values";
import { PaymentTransactionTypeOptions, PaymentTypeEnum } from "@/db/enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestPaymentOrder } from "@/tests/generators/generate-test-payment-order";
import { generateTestPaymentWithTransactions } from "@/tests/generators/generate-test-payment-with-transaction";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { afterAll, describe, expect, it, vi } from "vitest";
import { type GetPaymentReturnType, getPayment } from "./get-payment";

describe("getPayment", async () => {
  // テスト用の利用者アカウントを作成
  const testUserWithAccount = await generateTestUserWithAccount();

  // テスト用の加盟店データを作成
  const testMerchant = await generateTestMerchant();

  // テスト用の加盟店担当者を作成
  const testMerchantStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
  });

  const paymentOrder = await generateTestPaymentOrder({
    userAccountId: testUserWithAccount.userAccount.id,
  });

  // テスト用の決済データを作成
  const testPayment = await generateTestPaymentWithTransactions({
    type: PaymentTypeEnum.CHARGE,
    userAccountId: testUserWithAccount.userAccount.id,
    merchantId: testMerchant.id,
    merchantStoreId: testMerchantStore.id,
    merchantStoreTerminalId: testMerchantStore.terminalId,
    transactionLength: PaymentTransactionTypeOptions.length,
    paymentOrderId: paymentOrder.id,
    transactions: (index) => ({
      type: PaymentTransactionTypeOptions[index],
      valueCharged: 1000,
      valueBalance: 1000,
      pointCharged: 1000,
      pointBalance: 1000,
    }),
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("ユーザーの決済情報を正常に取得できること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    const result = await getPayment({
      paymentOrderId: testPayment.paymentOrderId!,
    });

    expect(result).toMatchObject<GetPaymentReturnType>({
      id: testPayment.id,
      type: testPayment.type,
      price: testPayment.price,
      status: "SUCCESS",
      tranAt: testPayment.tranAt,
      paymentTransactions: testPayment.paymentTransactions.map(
        (transaction) => ({
          id: transaction.id,
          type: transaction.type,
          valueUsed: transaction.valueUsed,
          valueCharged: transaction.valueCharged,
          valueBalance: transaction.valueBalance,
          valueIncentive: transaction.valueIncentive,
          pointUsed: transaction.pointUsed,
          pointCharged: transaction.pointCharged,
          pointBalance: transaction.pointBalance,
          pointIncentive: transaction.pointIncentive,
        }),
      ),
      total: calcPaymentTotalValue(testPayment.paymentTransactions),
      merchant: {
        name: testMerchant.name,
      },
      merchantStore: {
        name: testMerchantStore.name,
      },
      paymentOrderId: testPayment.paymentOrderId,
      pointEvent: null,
      pointReward: null,
      pointRewardShipment: null,
      pointRewardDonation: null,
      referencePaymentId: null,
      referencePayment: null,
    });
  });

  it("決済情報が存在しない場合、エラーがスローされること", async () => {
    await expect(
      getPayment({ paymentId: "non-existent-payment-id" }),
    ).rejects.toThrow();
  });

  it("ログインユーザーと取得対象の決済情報の作成者ユーザーが異なる場合、エラーがスローされること", async () => {
    const anotherUser = await generateTestUserWithAccount();
    mockCheckUserWithAccount(anotherUser);

    await expect(getPayment({ paymentId: testPayment.id })).rejects.toThrow();
  });
});
