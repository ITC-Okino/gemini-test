import mockCheckUserWithAccount from "@/app/(user)/_service/provider/mock/mock-check-user-with-account";
import * as createPaymentSettlements from "@/core/lib/coupon-system/payment/transaction";
import { activateCard } from "@/core/lib/coupon-system/services/card/activate";
import { chargeCard } from "@/core/lib/coupon-system/services/card/charge";
import { paymentConnection } from "@/core/lib/coupon-system/services/utils/connection";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import { logger } from "@/core/lib/logger";
import { getId } from "@/core/lib/utils/id";
import { db } from "@/db";
import { paymentSettlements, payments } from "@/db/schema/payment";
import { generateTestCard } from "@/tests/generators/generate-test-card";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestPaymentOrder } from "@/tests/generators/generate-test-payment-order";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { payMPMAction } from "./pay-mpm-action";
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

describe("payMPMAction", async () => {
  const testMerchant = await generateTestMerchant();
  const testMerchantStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
  });

  const testUserWithAccount = await generateTestUserWithAccount();
  const testUserAccount = testUserWithAccount.userAccount;
  const testUserAccountCard = await generateTestCard();

  beforeAll(async () => {
    await activateCard({
      type: "valuecard",
      methodType: "MPM",
      cardNo: testUserAccountCard.cardNo,
      pinCode: testUserAccountCard.pinCode,
      userAccountId: testUserAccount.id,
      merchantStoreTerminalId: testMerchantStore.terminalId,
    });
  });

  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常に決済が完了すること（ポイント不使用）", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    const paymentOrder = await generateTestPaymentOrder({
      userAccountId: testUserAccount.id,
    });

    // チャージする
    await chargeCard({
      type: "valuecard",
      methodType: "MPM",
      cardNo: testUserAccountCard.cardNo,
      pinCode: testUserAccountCard.pinCode,
      providerTerminalId: paymentConnection.providerTerminalId,
      value: 1000,
      point: 0,
    });

    // 決済する
    const result = await payMPMAction({
      paymentOrderId: paymentOrder.id,
      merchantStoreId: testMerchantStore.id,
      volume: 1000,
      valueBalance: 2000,
      pointBalance: 500,
      shouldUsePoint: false,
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
    expect(payment).toEqual({
      id: expect.any(String),
      type: "USE",
      methodType: "MPM",
      price: 1000,
      status: "SUCCESS",
      paymentOrderId: paymentOrder.id,
      paymentOrderTokenId: null,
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
    const paymentOrder = await generateTestPaymentOrder({
      userAccountId: testUserAccount.id,
    });

    // チャージする
    await chargeCard({
      type: "valuecard",
      methodType: "MPM",
      cardNo: testUserAccountCard.cardNo,
      pinCode: testUserAccountCard.pinCode,
      providerTerminalId: paymentConnection.providerTerminalId,
      value: 1000,
      point: 500,
    });

    // 決済する
    const result = await payMPMAction({
      volume: 1500,
      valueBalance: 2000,
      pointBalance: 500,
      paymentOrderId: paymentOrder.id,
      merchantStoreId: testMerchantStore.id,
      shouldUsePoint: true,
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

    expect(payment).toEqual({
      id: expect.any(String),
      type: "USE",
      methodType: "MPM",
      price: 1500,
      status: "SUCCESS",
      paymentOrderId: paymentOrder.id,
      paymentOrderTokenId: null,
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
          pointUsed: 500,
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

  it("残高が不足している場合、エラーが返却されること", async () => {
    const paymentOrder = await generateTestPaymentOrder({
      userAccountId: testUserAccount.id,
    });

    mockCheckUserWithAccount(testUserWithAccount);

    // 決済する（残高0円に対して1000円の支払いを試みる）
    const result = await payMPMAction({
      volume: 1000,
      paymentOrderId: paymentOrder.id,
      merchantStoreId: testMerchantStore.id,
      valueBalance: 1000,
      pointBalance: 1000,
      shouldUsePoint: false,
    });

    expect(result.ok).toBe(false);
    if (result.ok) throw new Error("result.ok is not false");

    expect(result.cause).toEqual({
      title: errorMessages.UnexpectedError,
      description: errorMessages.SERVER_RESPONSE_ERROR,
    });
  });

  it("店舗が非公開の場合、エラーが返却されること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    const unpublishedStore = await generateTestMerchantStore({
      merchantId: testMerchant.id,
      published: false,
    });

    const result = await payMPMAction({
      volume: 1000,
      paymentOrderId: getId(),
      merchantStoreId: unpublishedStore.id,
      valueBalance: 2000,
      pointBalance: 500,
      shouldUsePoint: false,
    });

    expect(result.ok).toBe(false);
    if (result.ok) throw new Error("result.ok is not fales");

    expect(result.cause).toEqual({
      title: errorMessages.UnexpectedError,
      description: errorMessages.SERVER_RESPONSE_ERROR,
    });
  });

  it("店舗情報が存在しない場合、エラーが返却されること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    const result = await payMPMAction({
      volume: 1000,
      paymentOrderId: getId(),
      merchantStoreId: getId(),
      valueBalance: 2000,
      pointBalance: 500,
      shouldUsePoint: false,
    });

    expect(result.ok).toBe(false);
    if (result.ok) throw new Error("result.ok is not fales");

    expect(result.cause).toEqual({
      title: "想定外のエラーが発生しました",
      description:
        "データの送信がエラーとなりました。しばらく待ってから再度お試しください。",
    });
  });

  it("カード情報が存在しない場合、エラーが返却されること", async () => {
    const invalidTestUserWithAccount = await generateTestUserWithAccount();
    mockCheckUserWithAccount(invalidTestUserWithAccount);

    const paymentOrder = await generateTestPaymentOrder({
      userAccountId: invalidTestUserWithAccount.userAccount.id,
    });

    const result = await payMPMAction({
      volume: 1000,
      paymentOrderId: paymentOrder.id,
      merchantStoreId: testMerchantStore.id,
      valueBalance: 2000,
      pointBalance: 500,
      shouldUsePoint: false,
    });

    expect(result.ok).toBe(false);
    if (result.ok) throw new Error("result.ok is not false");

    expect(result.cause).toEqual({
      title: errorMessages.UnexpectedError,
      description: errorMessages.SERVER_RESPONSE_ERROR,
    });
  });

  it("決済精算データの作成に失敗した場合、エラーログが出力されること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    const paymentOrder = await generateTestPaymentOrder({
      userAccountId: testUserAccount.id,
    });

    // チャージする
    await chargeCard({
      type: "valuecard",
      methodType: "MPM",
      cardNo: testUserAccountCard.cardNo,
      pinCode: testUserAccountCard.pinCode,
      providerTerminalId: paymentConnection.providerTerminalId,
      value: 1000,
      point: 0,
    });

    const loggerErrorSpy = vi.spyOn(logger, "error");

    // createPaymentSettlementsをモックしてエラーを発生させる
    vi.spyOn(
      createPaymentSettlements,
      "createPaymentSettlements",
    ).mockRejectedValueOnce(new Error("Settlement error"));

    const result = await payMPMAction({
      paymentOrderId: paymentOrder.id,
      merchantStoreId: testMerchantStore.id,
      volume: 1000,
      valueBalance: 2000,
      pointBalance: 500,
      shouldUsePoint: false,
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
      { timeout: 2400 }, // next/afterのモックの実行完了を考慮して待機
    );
  });
});
