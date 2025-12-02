import * as createPaymentSettlements from "@/core/lib/coupon-system/payment/transaction";
import { activateCard } from "@/core/lib/coupon-system/services/card/activate";
import { chargeCard } from "@/core/lib/coupon-system/services/card/charge";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import { logger } from "@/core/lib/logger";
import { db } from "@/db";
import { paymentSettlements, payments } from "@/db/schema/payment";
import { generateTestCard } from "@/tests/generators/generate-test-card";
import { generateTestCardNoWithToken } from "@/tests/generators/generate-test-card-no-with-token";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestPaymentOrder } from "@/tests/generators/generate-test-payment-order";
import { generateTestPaymentOrderToken } from "@/tests/generators/generate-test-payment-order-token";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { generateTestUserWithMerchantStore } from "@/tests/generators/generate-test-user-with-merchant-store";
import mockGetCurrentUser from "@/tests/mocks/mock-get-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { payCPMAction } from "./pay-cpm-action";

// テストの前にafterをモック
vi.mock("next/server", () => ({
  after: vi.fn().mockImplementation(async (callback) => {
    // 非同期関数を確実に実行して完了を待つ
    return await callback();
  }),
}));

// siteConfigのモックを設定
vi.mock("@/app/_config/site-config", () => ({
  siteConfig: {
    provider: {
      settlement: {
        valueUsageFeeRate: "0.0215", // 2.15%の手数料率
        consumptionTaxRate: "0.1", // 10%の消費税率
        pointUsageFeeRate: "0.03", // 3%のポイント利用手数料
      },
    },
  },
}));

describe("payCPMAction", async () => {
  const testMerchant = await generateTestMerchant();
  const testMerchantStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
  });
  const testUserWithMerchantStore = await generateTestUserWithMerchantStore({
    merchantStoreId: testMerchantStore.id,
  });

  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常に決済が完了すること（ポイント不使用）", async () => {
    mockGetCurrentUser(testUserWithMerchantStore);

    const testUserWithAccount = await generateTestUserWithAccount();
    const testUserAccount = testUserWithAccount.userAccount;

    const { cardNo, cardToken } = generateTestCardNoWithToken();
    const testUserAccountCard = await generateTestCard({ cardNo });

    await activateCard({
      type: "valuecard",
      methodType: null,
      cardNo: testUserAccountCard.cardNo,
      pinCode: testUserAccountCard.pinCode,
      userAccountId: testUserAccount.id,
      merchantStoreTerminalId: testMerchantStore.terminalId,
    });

    await chargeCard({
      type: "valuecard",
      methodType: "CPM",
      cardNo: cardNo,
      pinCode: testUserAccountCard.pinCode,
      merchantStoreTerminalId: testMerchantStore.terminalId,
      value: 2000,
      point: 400,
    });

    const paymentOrder = await generateTestPaymentOrder({
      userAccountId: testUserAccount.id,
    });

    const paymentOrderToken = await generateTestPaymentOrderToken({
      paymentOrderId: paymentOrder.id,
      cardNo: testUserAccountCard.cardNo,
      cardToken: cardToken,
      shouldUsePoint: false,
    });

    const result = await payCPMAction({
      storeId: testMerchantStore.id,
      cardToken: paymentOrderToken.cardToken,
      volume: 1000,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("result.ok is not true");

    expect(result.data).toEqual<typeof result.data>({
      isSuccess: true,
      hasTimeout: false,
      paymentOrderId: expect.any(String),
    });

    const payment = await db.query.payments.findFirst({
      where: eq(payments.paymentOrderId, result.data.paymentOrderId),
      columns: {
        id: true,
        type: true,
        methodType: true,
        price: true,
        status: true,
        paymentOrderId: true,
        paymentOrderTokenId: true,
        merchantId: true,
        merchantStoreId: true,
        merchantStoreTerminalId: true,
        userAccountId: true,
        referencePaymentId: true,
      },
      with: {
        paymentTransactions: {
          columns: {
            id: true,
            type: true,
            status: true,
            valueUsed: true,
            valueCharged: true,
            valueIncentive: true,
            valueBalance: true,
            pointUsed: true,
            pointCharged: true,
            pointIncentive: true,
            pointBalance: true,
            merchantId: true,
            merchantStoreId: true,
            merchantStoreTerminalId: true,
            userAccountId: true,
          },
        },
      },
    });
    if (!payment) throw new Error("payment is not found");

    // 決済情報の検証
    expect(payment).toEqual<typeof payment>({
      id: expect.any(String),
      type: "USE",
      methodType: "CPM",
      price: 1000,
      status: "SUCCESS",
      paymentOrderId: paymentOrder.id,
      paymentOrderTokenId: paymentOrderToken.id,
      merchantId: testMerchant.id,
      merchantStoreId: testMerchantStore.id,
      merchantStoreTerminalId: testMerchantStore.terminalId,
      userAccountId: testUserAccount.id,
      referencePaymentId: null,
      paymentTransactions: [
        {
          id: expect.any(String),
          type: "VALUE",
          status: "SUCCESS",
          valueUsed: 1000,
          valueCharged: 0,
          valueIncentive: 0,
          valueBalance: expect.any(Number),
          pointUsed: 0,
          pointCharged: 0,
          pointIncentive: 0,
          pointBalance: expect.any(Number),
          merchantId: testMerchant.id,
          merchantStoreId: testMerchantStore.id,
          merchantStoreTerminalId: testMerchantStore.terminalId,
          userAccountId: testUserAccount.id,
        },
      ],
    } satisfies typeof payment);

    // 決済精算データの検証
    // next/afterを利用してPaymentSettlementを作成しているため、非同期関数の完了をwaitForで待つ
    await vi.waitFor(
      async () => {
        // このケースはPaymentTransactionが1つしかないので、paymentTransactions[0]とする。
        const settlement = await db.query.paymentSettlements.findFirst({
          where: eq(
            paymentSettlements.paymentTransactionId,
            payment.paymentTransactions[0].id,
          ),
        });
        expect(settlement).not.toBeNull();

        const expectedPaymentAmount = 1000;
        const expectedPaymentFee = Math.floor(expectedPaymentAmount * 0.0215); // 1000 * 2.15% = 21.5 → 21
        const expectedPaymentFeeConsumptionTax = Math.floor(
          expectedPaymentFee * 0.1,
        ); // 21 * 10% = 2.1 → 2

        expect(settlement).toEqual({
          id: expect.any(String),
          merchantId: testMerchant.id,
          merchantStoreId: testMerchantStore.id,
          paymentTransactionId: expect.any(String),
          chargeAmount: 0,
          chargeFee: 0,
          chargeFeeConsumptionTax: 0,
          chargeCancelAmount: 0,
          chargeCancelFee: 0,
          chargeCancelFeeConsumptionTax: 0,
          paymentAmount: expectedPaymentAmount,
          paymentFee: expectedPaymentFee,
          paymentFeeConsumptionTax: expectedPaymentFeeConsumptionTax,
          paymentCancelAmount: 0,
          paymentCancelFee: 0,
          paymentCancelFeeConsumptionTax: 0,
          pointPaymentAmount: 0,
          pointPaymentFee: 0,
          pointPaymentCancelAmount: 0,
          pointPaymentCancelFee: 0,
          pointRewardIssueCount: 0,
          pointRewardUsageAmount: 0,
          pointRewardUsageConsumptionTax: 0,
          settlementAt: expect.any(Date),
          createdAt: expect.any(Date),
          updatedAt: expect.any(Date),
        });
      },
      { timeout: 2400 }, // next/afterのモックの実行完了を考慮して待機
    );
  });

  it("正常に決済が完了すること（ポイント使用）", async () => {
    mockGetCurrentUser(testUserWithMerchantStore);

    const testUserWithAccount = await generateTestUserWithAccount();
    const testUserAccount = testUserWithAccount.userAccount;

    const { cardNo, cardToken } = generateTestCardNoWithToken();
    const testUserAccountCard = await generateTestCard({ cardNo });

    await activateCard({
      type: "valuecard",
      methodType: null,
      cardNo: testUserAccountCard.cardNo,
      pinCode: testUserAccountCard.pinCode,
      userAccountId: testUserAccount.id,
      merchantStoreTerminalId: testMerchantStore.terminalId,
    });

    await chargeCard({
      type: "valuecard",
      methodType: "CPM",
      cardNo: testUserAccountCard.cardNo,
      pinCode: testUserAccountCard.pinCode,
      merchantStoreTerminalId: testMerchantStore.terminalId,
      value: 2000,
      point: 400,
    });

    const paymentOrder = await generateTestPaymentOrder({
      userAccountId: testUserAccount.id,
    });

    const paymentOrderToken = await generateTestPaymentOrderToken({
      paymentOrderId: paymentOrder.id,
      cardNo: testUserAccountCard.cardNo,
      cardToken: cardToken,
      shouldUsePoint: true,
    });

    const result = await payCPMAction({
      storeId: testMerchantStore.id,
      cardToken: paymentOrderToken.cardToken,
      volume: 2400, // ポイントは 2000円 残っているのでポイントは 2000円 使用され、残りの 400円 は現金で支払う
    });

    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("result.ok is not true");

    expect(result.data).toEqual<typeof result.data>({
      isSuccess: true,
      hasTimeout: false,
      paymentOrderId: expect.any(String),
    });

    const payment = await db.query.payments.findFirst({
      where: eq(payments.paymentOrderId, result.data.paymentOrderId),
      columns: {
        id: true,
        type: true,
        methodType: true,
        price: true,
        status: true,
        paymentOrderId: true,
        paymentOrderTokenId: true,
        merchantId: true,
        merchantStoreId: true,
        merchantStoreTerminalId: true,
        userAccountId: true,
        referencePaymentId: true,
      },
      with: {
        paymentTransactions: {
          columns: {
            id: true,
            type: true,
            status: true,
            valueUsed: true,
            valueCharged: true,
            valueIncentive: true,
            valueBalance: true,
            pointUsed: true,
            pointCharged: true,
            pointIncentive: true,
            pointBalance: true,
            merchantId: true,
            merchantStoreId: true,
            merchantStoreTerminalId: true,
            userAccountId: true,
          },
        },
      },
    });
    if (!payment) throw new Error("payment is not found");

    expect(payment).toEqual<typeof payment>({
      id: expect.any(String),
      type: "USE",
      methodType: "CPM",
      price: 2400,
      status: "SUCCESS",
      paymentOrderId: paymentOrder.id,
      paymentOrderTokenId: paymentOrderToken.id,
      merchantId: testMerchant.id,
      merchantStoreId: testMerchantStore.id,
      merchantStoreTerminalId: testMerchantStore.terminalId,
      userAccountId: testUserAccount.id,
      referencePaymentId: null,
      paymentTransactions: [
        {
          id: expect.any(String),
          type: "POINT",
          status: "SUCCESS",
          valueUsed: 0,
          valueCharged: 0,
          valueIncentive: 0,
          valueBalance: expect.any(Number),
          pointUsed: 400,
          pointCharged: 0,
          pointIncentive: 0,
          pointBalance: expect.any(Number),
          merchantId: testMerchant.id,
          merchantStoreId: testMerchantStore.id,
          merchantStoreTerminalId: testMerchantStore.terminalId,
          userAccountId: testUserAccount.id,
        },
        {
          id: expect.any(String),
          type: "VALUE",
          status: "SUCCESS",
          valueUsed: 2000,
          valueCharged: 0,
          valueIncentive: 0,
          valueBalance: expect.any(Number),
          pointUsed: 0,
          pointCharged: 0,
          pointIncentive: 0,
          pointBalance: expect.any(Number),
          merchantId: testMerchant.id,
          merchantStoreId: testMerchantStore.id,
          merchantStoreTerminalId: testMerchantStore.terminalId,
          userAccountId: testUserAccount.id,
        },
      ],
    } satisfies typeof payment);

    await vi.waitFor(
      async () => {
        // paymentTransactionsの各要素に対して精算データを検証
        for (const transaction of payment.paymentTransactions) {
          const settlement = await db.query.paymentSettlements.findFirst({
            where: eq(paymentSettlements.paymentTransactionId, transaction.id),
          });
          expect(settlement).not.toBeNull();

          let expectedPaymentAmount = 0;
          let expectedPaymentFee = 0;
          let expectedPaymentFeeConsumptionTax = 0;
          let expectedPointPaymentAmount = 0;
          let expectedPointPaymentFee = 0;

          if (transaction.type === "VALUE") {
            expectedPaymentAmount = transaction.valueUsed ?? 0;
            expectedPaymentFee = Math.floor(expectedPaymentAmount * 0.0215); // 2.15%の手数料率
            expectedPaymentFeeConsumptionTax = Math.floor(
              expectedPaymentFee * 0.1,
            ); // 10%の消費税率
          }

          if (transaction.type === "POINT") {
            expectedPointPaymentAmount = transaction.pointUsed ?? 0;
            expectedPointPaymentFee = Math.floor(
              expectedPointPaymentAmount * 0.03,
            ); // 3%のポイント利用手数料
          }

          expect(settlement).toEqual({
            id: expect.any(String),
            merchantId: testMerchant.id,
            merchantStoreId: testMerchantStore.id,
            paymentTransactionId: expect.any(String),
            chargeAmount: 0,
            chargeFee: 0,
            chargeFeeConsumptionTax: 0,
            chargeCancelAmount: 0,
            chargeCancelFee: 0,
            chargeCancelFeeConsumptionTax: 0,
            paymentAmount: expectedPaymentAmount,
            paymentFee: expectedPaymentFee,
            paymentFeeConsumptionTax: expectedPaymentFeeConsumptionTax,
            paymentCancelAmount: 0,
            paymentCancelFee: 0,
            paymentCancelFeeConsumptionTax: 0,
            pointPaymentAmount: expectedPointPaymentAmount,
            pointPaymentFee: expectedPointPaymentFee,
            pointPaymentCancelAmount: 0,
            pointPaymentCancelFee: 0,
            pointRewardIssueCount: 0,
            pointRewardUsageAmount: 0,
            pointRewardUsageConsumptionTax: 0,
            settlementAt: expect.any(Date),
            createdAt: expect.any(Date),
            updatedAt: expect.any(Date),
          });
        }
      },
      { timeout: 2400 }, // next/afterのモックの実行完了を考慮して待機
    );
  });

  it("店舗情報が存在しない場合、エラーが返却されること", async () => {
    mockGetCurrentUser(testUserWithMerchantStore);

    const result = await payCPMAction({
      storeId: "non_existent_store_id",
      volume: 1000,
      cardToken: "non_existent_token",
    });

    expect(result.ok).toBe(false);
    if (result.ok) throw new Error("result.ok is not false");

    expect(result.cause).toEqual({
      title: errorMessages.UnexpectedError,
      description: errorMessages.SERVER_RESPONSE_ERROR,
    });
  });

  it("店舗が非公開の場合、エラーが返却されること", async () => {
    const testUnpublishedMerchantStore = await generateTestMerchantStore({
      merchantId: testMerchant.id,
      published: false,
    });

    const testUserWithUnpublishedMerchantStore =
      await generateTestUserWithMerchantStore({
        merchantStoreId: testUnpublishedMerchantStore.id,
      });

    mockGetCurrentUser(testUserWithUnpublishedMerchantStore);

    const result = await payCPMAction({
      storeId: testUnpublishedMerchantStore.id,
      volume: 1000,
      cardToken: "any-token",
    });

    expect(result.ok).toBe(false);
    if (result.ok) throw new Error("result.ok is not false");

    expect(result.cause).toEqual({
      title: errorMessages.UnexpectedError,
      description: errorMessages.SERVER_RESPONSE_ERROR,
    });
  });

  it("決済精算データの作成に失敗した場合、エラーログが出力されること", async () => {
    mockGetCurrentUser(testUserWithMerchantStore);

    const testUserWithAccount = await generateTestUserWithAccount();
    const testUserAccount = testUserWithAccount.userAccount;

    const { cardNo, cardToken } = generateTestCardNoWithToken();
    const testUserAccountCard = await generateTestCard({ cardNo });

    await activateCard({
      type: "valuecard",
      methodType: null,
      cardNo: testUserAccountCard.cardNo,
      pinCode: testUserAccountCard.pinCode,
      userAccountId: testUserAccount.id,
      merchantStoreTerminalId: testMerchantStore.terminalId,
    });

    await chargeCard({
      type: "valuecard",
      methodType: "CPM",
      cardNo: testUserAccountCard.cardNo,
      pinCode: testUserAccountCard.pinCode,
      merchantStoreTerminalId: testMerchantStore.terminalId,
      value: 2000,
      point: 400,
    });

    const paymentOrder = await generateTestPaymentOrder({
      userAccountId: testUserAccount.id,
    });

    const paymentOrderToken = await generateTestPaymentOrderToken({
      paymentOrderId: paymentOrder.id,
      cardNo: testUserAccountCard.cardNo,
      cardToken: cardToken,
      shouldUsePoint: false,
    });

    const loggerErrorSpy = vi.spyOn(logger, "error");

    // createPaymentSettlementsをモックしてエラーを発生させる
    vi.spyOn(
      createPaymentSettlements,
      "createPaymentSettlements",
    ).mockRejectedValueOnce(new Error("Settlement error"));

    const result = await payCPMAction({
      storeId: testMerchantStore.id,
      cardToken: paymentOrderToken.cardToken,
      volume: 1000,
    });

    expect(result.ok).toBe(true);

    // logger.errorが呼び出されるのを待つ
    await vi.waitFor(
      async () => {
        expect(loggerErrorSpy).toHaveBeenCalledWith(
          "決済精算データ作成に失敗しました",
          expect.any(Object),
          expect.any(Error),
        );
      },
      { timeout: 2400 },
    );
  });
});
