import * as createPaymentSettlements from "@/core/lib/coupon-system/payment/transaction";
import { activateCard } from "@/core/lib/coupon-system/services/card/activate";
import * as MerchantReturnService from "@/core/lib/coupon-system/services/merchant/return";
import { tokenization } from "@/core/lib/coupon-system/services/merchant/tokenization";
import { useMerchant } from "@/core/lib/coupon-system/services/merchant/use";
import * as MerchantUseCancelService from "@/core/lib/coupon-system/services/merchant/useCancel";
import { paymentConnection } from "@/core/lib/coupon-system/services/utils/connection";
import { logger } from "@/core/lib/logger";
import { getId } from "@/core/lib/utils/id";
import { db } from "@/db";
import { paymentSettlements, payments } from "@/db/schema/payment";
import { generateTestCard } from "@/tests/generators/generate-test-card";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUser } from "@/tests/generators/generate-test-user";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { generateTestUserWithMerchantStore } from "@/tests/generators/generate-test-user-with-merchant-store";
import mockGetCurrentUser from "@/tests/mocks/mock-get-current-user";
import { eq, or } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { returnPaymentAction } from "./return-payment-action";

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

describe("returnPaymentAction", async () => {
  // テスト用の利用者アカウントを作成
  const testUserWithAccount = await generateTestUserWithAccount();
  // テスト用の店舗担当者を作成
  const testUser = await generateTestUser();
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

  // カードを生成
  const card = await generateTestCard();
  let cardToken: string;

  beforeAll(async () => {
    // カードを有効化
    await activateCard({
      type: "valuecard",
      methodType: null,
      cardNo: card.cardNo,
      pinCode: card.pinCode,
      providerTerminalId: paymentConnection.providerTerminalId,
      userAccountId: testUserWithAccount.userAccount.id,
    });

    // 有効化したカードのトークン化
    const tokenizationResult = await tokenization({
      type: "valuegateway-token",
      cardNo: card.cardNo,
    });

    cardToken = tokenizationResult.result.token;
  });

  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常に返金が完了すること（残高利用のみ）", async () => {
    mockGetCurrentUser(testUserWithMerchantStore);

    // テスト用の利用を作成
    const useResult = await useMerchant({
      type: "valuegateway",
      methodType: "CPM",
      cardToken,
      merchantId: testMerchant.id,
      merchantStoreId: testMerchantStore.id,
      merchantStoreTerminalId: testMerchantStore.terminalId,
      userAccountId: testUserWithAccount.userAccount.id,
      value: 100,
    });

    const useTransaction = useResult.successTransactions[0];

    if (!useTransaction) {
      throw new Error("利用トランザクションが存在しません");
    }

    const result = await returnPaymentAction({
      paymentId: useResult.payment.id,
      storeId: testMerchantStore.id,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("result.ok is not true");

    expect(result.data).toEqual({
      isSuccess: true,
      paymentId: expect.any(String),
    });

    const payment = await db.query.payments.findFirst({
      where: result.data.paymentId
        ? eq(payments.id, result.data.paymentId)
        : undefined,
      columns: {
        id: true,
        type: true,
        methodType: true,
        price: true,
        status: true,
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

    expect(payment).toEqual({
      id: expect.any(String),
      type: "RETURN",
      methodType: null,
      price: useResult.payment.price,
      status: "SUCCESS",
      merchantId: testMerchant.id,
      merchantStoreId: testMerchantStore.id,
      merchantStoreTerminalId: testMerchantStore.terminalId,
      userAccountId: testUserWithAccount.userAccount.id,
      referencePaymentId: useResult.payment.id,
      paymentTransactions: [
        {
          id: expect.any(String),
          type: "VALUE_CANCEL",
          status: "SUCCESS",
          valueUsed: -100,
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
          userAccountId: testUserWithAccount.userAccount.id,
        },
      ],
    });

    if (!payment) throw new Error("payment is not found");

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

        const expectedReturnAmount = 100;
        const expectedReturnFee = Math.floor(expectedReturnAmount * 0.0215); // 100 * 2.15% = 2.15 → 2
        const expectedReturnFeeConsumptionTax = Math.floor(
          expectedReturnFee * 0.1,
        ); // 2 * 10% = 0.2 → 0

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
          paymentAmount: 0,
          paymentFee: 0,
          paymentFeeConsumptionTax: 0,
          paymentCancelAmount: expectedReturnAmount,
          paymentCancelFee: expectedReturnFee,
          paymentCancelFeeConsumptionTax: expectedReturnFeeConsumptionTax,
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

  it("正常に取消が完了すること（ポイント利用のみ）", async () => {
    mockGetCurrentUser(testUserWithMerchantStore);

    // テスト用のポイント利用を作成
    const useResult = await useMerchant({
      type: "valuegateway",
      methodType: "CPM",
      cardToken,
      merchantId: testMerchant.id,
      merchantStoreId: testMerchantStore.id,
      merchantStoreTerminalId: testMerchantStore.terminalId,
      userAccountId: testUserWithAccount.userAccount.id,
      point: 200,
    });

    const useTransaction = useResult.successTransactions[0];

    if (!useTransaction) {
      throw new Error("利用トランザクションが存在しません");
    }

    const result = await returnPaymentAction({
      paymentId: useResult.payment.id,
      storeId: testMerchantStore.id,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("result.ok is not true");

    expect(result.data).toEqual({
      isSuccess: true,
      paymentId: expect.any(String),
    });

    const payment = await db.query.payments.findFirst({
      where: result.data.paymentId
        ? eq(payments.id, result.data.paymentId)
        : undefined,
      columns: {
        id: true,
        type: true,
        methodType: true,
        price: true,
        status: true,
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

    expect(payment).toEqual({
      id: expect.any(String),
      type: "USE_CANCEL",
      methodType: null,
      price: useResult.payment.price,
      status: "SUCCESS",
      merchantId: testMerchant.id,
      merchantStoreId: testMerchantStore.id,
      merchantStoreTerminalId: testMerchantStore.terminalId,
      userAccountId: testUserWithAccount.userAccount.id,
      referencePaymentId: useResult.payment.id,
      paymentTransactions: [
        {
          id: expect.any(String),
          type: "POINT_CANCEL",
          status: "SUCCESS",
          valueUsed: 0,
          valueCharged: 0,
          valueIncentive: 0,
          valueBalance: expect.any(Number),
          pointUsed: -200,
          pointCharged: 0,
          pointIncentive: 0,
          pointBalance: expect.any(Number),
          merchantId: testMerchant.id,
          merchantStoreId: testMerchantStore.id,
          merchantStoreTerminalId: testMerchantStore.terminalId,
          userAccountId: testUserWithAccount.userAccount.id,
        },
      ],
    });

    if (!payment) throw new Error("payment is not found");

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

        const expectedReturnAmount = 200;
        const expectedReturnFee = Math.floor(expectedReturnAmount * 0.03); // 200 * 3% = 6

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
          paymentAmount: 0,
          paymentFee: 0,
          paymentFeeConsumptionTax: 0,
          paymentCancelAmount: 0,
          paymentCancelFee: 0,
          paymentCancelFeeConsumptionTax: 0,
          pointPaymentAmount: 0,
          pointPaymentFee: 0,
          pointPaymentCancelAmount: expectedReturnAmount,
          pointPaymentCancelFee: expectedReturnFee,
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

  it("正常に取消が完了すること（ポイントと現金併用）", async () => {
    mockGetCurrentUser(testUserWithMerchantStore);

    // テスト用のポイントと現金併用の利用を作成
    const useResult = await useMerchant({
      type: "valuegateway",
      methodType: "CPM",
      cardToken,
      merchantId: testMerchant.id,
      merchantStoreId: testMerchantStore.id,
      merchantStoreTerminalId: testMerchantStore.terminalId,
      userAccountId: testUserWithAccount.userAccount.id,
      point: 200,
      value: 300,
    });

    const useTransaction = useResult.successTransactions[0];

    if (!useTransaction) {
      throw new Error("利用トランザクションが存在しません");
    }

    const result = await returnPaymentAction({
      paymentId: useResult.payment.id,
      storeId: testMerchantStore.id,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("result.ok is not true");

    expect(result.data).toEqual({
      isSuccess: true,
      paymentId: expect.any(String),
    });

    const payment = await db.query.payments.findFirst({
      where: result.data.paymentId
        ? eq(payments.id, result.data.paymentId)
        : undefined,
      columns: {
        id: true,
        type: true,
        methodType: true,
        price: true,
        status: true,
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

    expect(payment).toEqual({
      id: expect.any(String),
      type: "USE_CANCEL",
      methodType: null,
      price: useResult.payment.price,
      status: "SUCCESS",
      merchantId: testMerchant.id,
      merchantStoreId: testMerchantStore.id,
      merchantStoreTerminalId: testMerchantStore.terminalId,
      userAccountId: testUserWithAccount.userAccount.id,
      referencePaymentId: useResult.payment.id,
      paymentTransactions: [
        {
          id: expect.any(String),
          type: "POINT_CANCEL",
          status: "SUCCESS",
          valueUsed: 0,
          valueCharged: 0,
          valueIncentive: 0,
          valueBalance: expect.any(Number),
          pointUsed: -200,
          pointCharged: 0,
          pointIncentive: 0,
          pointBalance: expect.any(Number),
          merchantId: testMerchant.id,
          merchantStoreId: testMerchantStore.id,
          merchantStoreTerminalId: testMerchantStore.terminalId,
          userAccountId: testUserWithAccount.userAccount.id,
        },
        {
          id: expect.any(String),
          type: "VALUE_CANCEL",
          status: "SUCCESS",
          valueUsed: -300,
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
          userAccountId: testUserWithAccount.userAccount.id,
        },
      ],
    });

    if (!payment) throw new Error("payment is not found");

    // 決済精算データの検証
    await vi.waitFor(
      async () => {
        const settlements = await db.query.paymentSettlements.findMany({
          where: or(
            eq(
              paymentSettlements.paymentTransactionId,
              payment.paymentTransactions[0].id,
            ),
            eq(
              paymentSettlements.paymentTransactionId,
              payment.paymentTransactions[1].id,
            ),
          ),
        });
        expect(settlements.length).toBe(2);

        // ポイント返金分の検証
        const pointSettlement = settlements.find(
          (s) => s.pointPaymentCancelAmount !== 0,
        );
        expect(pointSettlement).not.toBeNull();

        const expectedPointReturnAmount = 200;
        const expectedPointReturnFee = Math.floor(
          expectedPointReturnAmount * 0.03,
        ); // 200 * 3% = 6

        expect(pointSettlement).toEqual({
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
          paymentAmount: 0,
          paymentFee: 0,
          paymentFeeConsumptionTax: 0,
          paymentCancelAmount: 0,
          paymentCancelFee: 0,
          paymentCancelFeeConsumptionTax: 0,
          pointPaymentAmount: 0,
          pointPaymentFee: 0,
          pointPaymentCancelAmount: expectedPointReturnAmount,
          pointPaymentCancelFee: expectedPointReturnFee,
          pointRewardIssueCount: 0,
          pointRewardUsageAmount: 0,
          pointRewardUsageConsumptionTax: 0,
          settlementAt: expect.any(Date),
          createdAt: expect.any(Date),
          updatedAt: expect.any(Date),
        });

        // 現金返金分の検証
        const valueSettlement = settlements.find(
          (s) => s.paymentCancelAmount !== 0,
        );
        expect(valueSettlement).not.toBeNull();

        const expectedValueReturnAmount = 300;
        const expectedValueReturnFee = Math.floor(
          expectedValueReturnAmount * 0.0215,
        ); // 300 * 2.15% = 6.45 → 6
        const expectedValueReturnFeeConsumptionTax = Math.floor(
          expectedValueReturnFee * 0.1,
        ); // 6 * 10% = 0.6 → 0

        expect(valueSettlement).toEqual({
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
          paymentAmount: 0,
          paymentFee: 0,
          paymentFeeConsumptionTax: 0,
          paymentCancelAmount: expectedValueReturnAmount,
          paymentCancelFee: expectedValueReturnFee,
          paymentCancelFeeConsumptionTax: expectedValueReturnFeeConsumptionTax,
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

    const result = await returnPaymentAction({
      paymentId: getId(),
      storeId: "non-existent-store-id",
    });

    expect(result.ok).toBe(false);
    if (result.ok) throw new Error("result.ok is not false");

    expect(result.cause).toEqual({
      title: "想定外のエラーが発生しました",
      description:
        "データの送信がエラーとなりました。しばらく待ってから再度お試しください。",
    });
  });

  it("決済情報が存在しない場合、エラーが返却されること", async () => {
    mockGetCurrentUser(testUserWithMerchantStore);

    const result = await returnPaymentAction({
      paymentId: getId(),
      storeId: testMerchantStore.id,
    });

    expect(result.ok).toBe(false);
    if (result.ok) throw new Error("result.ok is not false");

    expect(result.cause).toEqual({
      title: "想定外のエラーが発生しました",
      description:
        "データの送信がエラーとなりました。しばらく待ってから再度お試しください。",
    });
  });

  it("決済詳細情報が存在しない場合、エラーが返却されること", async () => {
    mockGetCurrentUser(testUserWithMerchantStore);

    // 決済情報のみ作成し、トランザクション情報は作成しない
    const payment = await db
      .insert(payments)
      .values({
        id: getId(),
        type: "USE",
        methodType: "CPM",
        price: 1000,
        status: "SUCCESS",
        merchantId: testMerchant.id,
        merchantStoreId: testMerchantStore.id,
        merchantStoreTerminalId: testMerchantStore.terminalId,
        userAccountId: testUserWithAccount.userAccount.id,
      })
      .returning()
      .get();

    const result = await returnPaymentAction({
      paymentId: payment.id,
      storeId: testMerchantStore.id,
    });

    expect(result.ok).toBe(false);
    if (result.ok) throw new Error("result.ok is not false");

    expect(result.cause).toEqual({
      title: "想定外のエラーが発生しました",
      description:
        "データの送信がエラーとなりました。しばらく待ってから再度お試しください。",
    });
  });

  it("決済精算データの作成に失敗した場合、エラーログが出力されること", async () => {
    mockGetCurrentUser(testUserWithMerchantStore);

    // テスト用の利用を作成
    const useResult = await useMerchant({
      type: "valuegateway",
      methodType: "CPM",
      cardToken,
      merchantId: testMerchant.id,
      merchantStoreId: testMerchantStore.id,
      merchantStoreTerminalId: testMerchantStore.terminalId,
      userAccountId: testUserWithAccount.userAccount.id,
      value: 100,
    });

    const loggerErrorSpy = vi.spyOn(logger, "error");

    // createPaymentSettlementsをモックしてエラーを発生させる
    vi.spyOn(
      createPaymentSettlements,
      "createPaymentSettlements",
    ).mockRejectedValueOnce(new Error("Settlement error"));

    const result = await returnPaymentAction({
      paymentId: useResult.payment.id,
      storeId: testMerchantStore.id,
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

  it("バリデーションエラーの場合、エラーが返却されること", async () => {
    mockGetCurrentUser(testUserWithMerchantStore);

    // paymentIdが空文字列の場合
    const result1 = await returnPaymentAction({
      paymentId: "",
      storeId: testMerchantStore.id,
    });

    expect(result1.ok).toBe(false);
    if (result1.ok) throw new Error("result1.ok is not false");

    expect(result1.cause).toEqual({
      title: "想定外のエラーが発生しました",
      description:
        "データの送信がエラーとなりました。しばらく待ってから再度お試しください。",
    });

    // merchantStoreIdが空文字列の場合
    const result2 = await returnPaymentAction({
      paymentId: getId(),
      storeId: "",
    });

    expect(result2.ok).toBe(false);
    if (result2.ok) throw new Error("result2.ok is not false");

    expect(result2.cause).toEqual({
      title: "想定外のエラーが発生しました",
      description:
        "データの送信がエラーとなりました。しばらく待ってから再度お試しください。",
    });
  });

  it("店舗利用者でないユーザーがアクセスした場合、エラーが返却されること", async () => {
    // 店舗メンバー情報を持たないユーザーでモック
    mockGetCurrentUser({
      ...testUser,
      merchantStoreMembers: [], // 店舗メンバー情報なし
    });

    const result = await returnPaymentAction({
      paymentId: getId(),
      storeId: testMerchantStore.id,
    });

    expect(result.ok).toBe(false);
    if (result.ok) throw new Error("result.ok is not false");

    expect(result.cause).toEqual({
      title: "想定外のエラーが発生しました",
      description:
        "データの送信がエラーとなりました。しばらく待ってから再度お試しください。",
    });
  });

  it("異なる店舗の店舗メンバーがアクセスした場合、エラーが返却されること", async () => {
    // 異なる店舗のメンバー情報でモック
    const differentStore = await generateTestMerchantStore({
      merchantId: testMerchant.id,
    });

    const differentUserWithMerchantStore =
      await generateTestUserWithMerchantStore({
        merchantStoreId: differentStore.id,
      });

    mockGetCurrentUser(differentUserWithMerchantStore);

    const result = await returnPaymentAction({
      paymentId: "test-payment-id",
      storeId: testMerchantStore.id, // 元の店舗ID
    });

    expect(result.ok).toBe(false);
    if (result.ok) throw new Error("result.ok is not false");

    expect(result.cause).toEqual({
      title: "想定外のエラーが発生しました",
      description:
        "データの送信がエラーとなりました。しばらく待ってから再度お試しください。",
    });
  });

  it("returnMerchantが失敗した場合、エラーが返却されること", async () => {
    vi.spyOn(MerchantReturnService, "returnMerchant").mockRejectedValue(
      new Error("returnMerchant failed"),
    );

    mockGetCurrentUser(testUserWithMerchantStore);

    // テスト用の利用を作成
    const useResult = await useMerchant({
      type: "valuegateway",
      methodType: "CPM",
      cardToken,
      merchantId: testMerchant.id,
      merchantStoreId: testMerchantStore.id,
      merchantStoreTerminalId: testMerchantStore.terminalId,
      userAccountId: testUserWithAccount.userAccount.id,
      value: 100,
    });

    const result = await returnPaymentAction({
      paymentId: useResult.payment.id,
      storeId: testMerchantStore.id,
    });

    expect(result.ok).toBe(false);
    if (result.ok) throw new Error("result.ok is not false");

    expect(result.cause).toEqual({
      title: "想定外のエラーが発生しました",
      description:
        "データの送信がエラーとなりました。しばらく待ってから再度お試しください。",
    });
  });

  it("useCancelMerchantが失敗した場合、エラーが返却されること", async () => {
    vi.spyOn(MerchantUseCancelService, "useCancelMerchant").mockRejectedValue(
      new Error("returnMerchant failed"),
    );

    mockGetCurrentUser(testUserWithMerchantStore);

    // テスト用のポイント利用を作成
    const useResult = await useMerchant({
      type: "valuegateway",
      methodType: "CPM",
      cardToken,
      merchantId: testMerchant.id,
      merchantStoreId: testMerchantStore.id,
      merchantStoreTerminalId: testMerchantStore.terminalId,
      userAccountId: testUserWithAccount.userAccount.id,
      point: 200,
    });

    const result = await returnPaymentAction({
      paymentId: useResult.payment.id,
      storeId: testMerchantStore.id,
    });

    expect(result.ok).toBe(false);
    if (result.ok) throw new Error("result.ok is not false");

    expect(result.cause).toEqual({
      title: "想定外のエラーが発生しました",
      description:
        "データの送信がエラーとなりました。しばらく待ってから再度お試しください。",
    });
  });
});
