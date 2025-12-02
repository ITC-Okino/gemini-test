import * as createPaymentSettlements from "@/core/lib/coupon-system/payment/transaction";
import { activateCard } from "@/core/lib/coupon-system/services/card/activate";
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
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { chargeCPMAction } from "./charge-cpm-action";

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
        valueChargeFeeRate: "0.0325", // 3.25%の手数料率
        consumptionTaxRate: "0.1", // 10%の消費税率
      },
    },
  },
}));

describe("chargeCPMAction", async () => {
  const testMerchant = await generateTestMerchant();
  const testMerchantStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
  });
  const testUserWithMerchantStore = await generateTestUserWithMerchantStore({
    merchantStoreId: testMerchantStore.id,
  });

  beforeAll(() => {
    vi.mock("next/navigation", () => ({
      forbidden: vi.fn(),
    }));
  });

  afterAll(() => {
    vi.resetAllMocks();
  });

  it("チャージが完了すること（現金のみ）", async () => {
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

    const paymentOrder = await generateTestPaymentOrder({
      userAccountId: testUserAccount.id,
    });

    const paymentOrderToken = await generateTestPaymentOrderToken({
      paymentOrderId: paymentOrder.id,
      cardNo: testUserAccountCard.cardNo,
      cardToken: cardToken,
      shouldUsePoint: false,
    });

    // チャージを実行する
    const result = await chargeCPMAction({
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
      type: "CHARGE",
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
          valueUsed: 0,
          valueCharged: 1000,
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
        const settlement = await db.query.paymentSettlements.findFirst({
          where: eq(
            paymentSettlements.paymentTransactionId,
            payment.paymentTransactions[0].id,
          ),
        });
        expect(settlement).not.toBeNull();

        const expectedChargeAmount = 1000;
        const expectedChargeFee = Math.floor(expectedChargeAmount * 0.0325); // 1000 * 3.25% = 32.5 → 32
        const expectedChargeFeeConsumptionTax = Math.floor(
          expectedChargeFee * 0.1,
        ); // 32 * 10% = 3.2 → 3

        expect(settlement).toEqual({
          id: expect.any(String),
          merchantId: testMerchant.id,
          merchantStoreId: testMerchantStore.id,
          paymentTransactionId: expect.any(String),
          chargeAmount: expectedChargeAmount,
          chargeFee: expectedChargeFee,
          chargeFeeConsumptionTax: expectedChargeFeeConsumptionTax,
          chargeCancelAmount: 0,
          chargeCancelFee: 0,
          chargeCancelFeeConsumptionTax: 0,
          paymentAmount: 0,
          paymentFee: 0,
          paymentFeeConsumptionTax: 0,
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

  it("店舗情報が存在しない場合、エラーが返却されること", async () => {
    mockGetCurrentUser(testUserWithMerchantStore);

    const result = await chargeCPMAction({
      storeId: "non_existent_store_id",
      volume: 1000,
      cardToken: "non_existent_token",
    });

    expect(result.ok).toBe(false);
    if (result.ok) throw new Error("result.ok is not false");

    expect(result.cause).toEqual({
      title: errorMessages.UnexpectedError,
      description: "IDの形式が正しくありません。",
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

    const result = await chargeCPMAction({
      storeId: testUnpublishedMerchantStore.id,
      volume: 1000,
      cardToken: "any-token",
    });

    expect(result.ok).toBe(false);
    if (result.ok) throw new Error("result.ok is not false");

    expect(result.cause).toEqual({
      title: errorMessages.UnexpectedError,
      description: "カードトークンは24桁の文字で入力してください。",
    });
  });

  it("退会予定の利用者のチャージ決済の場合、エラーが返却されること", async () => {
    mockGetCurrentUser(testUserWithMerchantStore);

    const testUserWithAccount = await generateTestUserWithAccount({
      userAccount: {
        cancelScheduledDate: "2025-02-20", // 退会予定日をセット
      },
    });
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

    const paymentOrder = await generateTestPaymentOrder({
      userAccountId: testUserAccount.id,
    });

    await generateTestPaymentOrderToken({
      paymentOrderId: paymentOrder.id,
      cardNo: testUserAccountCard.cardNo,
      cardToken: cardToken,
      shouldUsePoint: false,
    });

    const result = await chargeCPMAction({
      storeId: testMerchantStore.id,
      cardToken: cardToken,
      volume: 1000,
    });

    expect(result.ok).toBe(false);
    if (result.ok) throw new Error("result.ok is not false");

    expect(result.cause).toEqual({
      title: errorMessages.UnexpectedError,
      description: "決済した利用者が退会予定です。",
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

    const result = await chargeCPMAction({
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
      { timeout: 2400 }, // next/afterのモックの実行完了を考慮して待機
    );
  });
});
