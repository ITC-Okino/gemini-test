import { generateTestCard } from "@/tests/generators/generate-test-card";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { beforeAll, describe, expect, test } from "vitest";
import { isFailedPaymentTransaction } from "../../../payment/executor";
import { activateCard } from "../../card/activate";
import { paymentConnection } from "../../utils/connection";
import { tokenization } from "../tokenization";
import { useMerchant } from "../use";
import { useCancelMerchant } from "./index";

describe("UseCancelMerchant", async () => {
  const merchant = await generateTestMerchant();
  const merchantStore = await generateTestMerchantStore({
    merchantId: merchant.id,
  });

  const userWithAccount = await generateTestUserWithAccount();
  const userAccount = userWithAccount.userAccount;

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
      userAccountId: userAccount.id,
    });

    // トークン化
    const tokenizationResult = await tokenization({
      type: "valuegateway-token",
      cardNo: card.cardNo,
    });

    cardToken = tokenizationResult.result.token;
  });

  test("基本バリューの利用を取り消せる", async () => {
    // 事前に利用を実行
    const useResult = await useMerchant({
      type: "valuegateway",
      methodType: "MPM",
      cardToken,
      merchantId: merchant.id,
      merchantStoreId: merchantStore.id,
      merchantStoreTerminalId: merchantStore.terminalId,
      userAccountId: userAccount.id,
      value: 1000,
    });

    expect(useResult.isSuccess).toBe(true);
    const chargeTransaction = useResult.successTransactions[0];

    if (!chargeTransaction) {
      throw new Error("利用トランザクションが存在しません");
    }

    // チャージ取り消しを実行
    const result = await useCancelMerchant({
      type: "valuegateway",
      methodType: "MPM",
      merchantId: merchant.id,
      merchantStoreId: merchantStore.id,
      merchantStoreTerminalId: merchantStore.terminalId,
      userAccountId: userAccount.id,
      value: 1000,
      referencePaymentId: useResult.payment.id,
      valueReferenceTransactionId: chargeTransaction.id,
      valueTargetReqNo: chargeTransaction.reqNo ?? "",
      pointReferenceTransactionId: "",
      pointTargetReqNo: "",
    });

    // 取り消しが成功したことを確認
    expect(result.isSuccess).toBe(true);

    // 決済情報を確認
    expect(result.payment).toEqual(
      expect.objectContaining({
        type: "USE_CANCEL",
        methodType: "MPM",
        status: "SUCCESS",
        merchantId: merchant.id,
        merchantStoreId: merchantStore.id,
        merchantStoreTerminalId: merchantStore.terminalId,
        userAccountId: userAccount.id,
        referencePaymentId: useResult.payment.id,
      }),
    );

    // トランザクション情報を確認
    const transaction = result.successTransactions[0];
    expect(transaction).toEqual(
      expect.objectContaining({
        type: "VALUE_CANCEL",
        status: "SUCCESS",
        merchantId: merchant.id,
        merchantStoreId: merchantStore.id,
        merchantStoreTerminalId: merchantStore.terminalId,
        userAccountId: userAccount.id,
        volume: 1000,
        volumeType: "VALUE",
        valueUsed: -1000,
        valueCharged: 0,
        valueBalance: 0,
        valueIncentive: 0,
        pointUsed: 0,
        pointCharged: 0,
        pointBalance: 0,
        pointIncentive: 0,
        originalErrorCode: null,
        originalErrorMessage: null,
      }),
    );

    // エラートランザクションが存在しないことを確認
    for (const transaction of result.errorTransactions) {
      expect(isFailedPaymentTransaction(transaction)).toBe(false);
    }

    // ロールバックされていないことを確認
    for (const transaction of result.successRollbackTransactions) {
      expect(transaction).toBeUndefined();
    }
    for (const transaction of result.errorRollbackTransactions) {
      expect(transaction).toBeUndefined();
    }
  });

  test("ポイントの利用を取り消せる", async () => {
    // 事前にチャージを実行
    const useResult = await useMerchant({
      type: "valuegateway",
      methodType: "CPM",
      cardToken,
      merchantId: merchant.id,
      merchantStoreId: merchantStore.id,
      merchantStoreTerminalId: merchantStore.terminalId,
      userAccountId: userAccount.id,
      point: 1000,
    });

    expect(useResult.isSuccess).toBe(true);
    const chargeTransaction = useResult.successTransactions[0];

    if (!chargeTransaction) {
      throw new Error("利用トランザクションが存在しません");
    }

    // チャージ取り消しを実行
    const result = await useCancelMerchant({
      type: "valuegateway",
      methodType: null,
      merchantId: merchant.id,
      merchantStoreId: merchantStore.id,
      merchantStoreTerminalId: merchantStore.terminalId,
      userAccountId: userAccount.id,
      point: 1000,
      referencePaymentId: useResult.payment.id,
      pointReferenceTransactionId: chargeTransaction.id,
      pointTargetReqNo: chargeTransaction.reqNo ?? "",
    });

    // 取り消しが成功したことを確認
    expect(result.isSuccess).toBe(true);

    // 決済情報を確認
    expect(result.payment).toEqual(
      expect.objectContaining({
        type: "USE_CANCEL",
        methodType: null,
        status: "SUCCESS",
        merchantId: merchant.id,
        merchantStoreId: merchantStore.id,
        merchantStoreTerminalId: merchantStore.terminalId,
        userAccountId: userAccount.id,
        referencePaymentId: useResult.payment.id,
      }),
    );

    // トランザクション情報を確認
    const transaction = result.successTransactions[0];
    expect(transaction).toEqual(
      expect.objectContaining({
        type: "POINT_CANCEL",
        status: "SUCCESS",
        operationType: "USE_CANCEL",
        merchantId: merchant.id,
        merchantStoreId: merchantStore.id,
        merchantStoreTerminalId: merchantStore.terminalId,
        userAccountId: userAccount.id,
        volume: 1000,
        volumeType: "POINT",
        valueUsed: 0,
        valueCharged: 0,
        valueBalance: 0,
        valueIncentive: 0,
        pointUsed: -1000,
        pointCharged: 0,
        pointBalance: 0,
        pointIncentive: 0,
        originalErrorCode: null,
        originalErrorMessage: null,
      }),
    );

    // エラートランザクションが存在しないことを確認
    for (const transaction of result.errorTransactions) {
      expect(isFailedPaymentTransaction(transaction)).toBe(false);
    }

    // ロールバックされていないことを確認
    for (const transaction of result.successRollbackTransactions) {
      expect(transaction).toBeUndefined();
    }
    for (const transaction of result.errorRollbackTransactions) {
      expect(transaction).toBeUndefined();
    }
  });

  test("決済IDが存在しない場合はエラーになる", async () => {
    // 事前に利用を実行
    const useResult = await useMerchant({
      type: "valuegateway",
      methodType: null,
      cardToken,
      merchantId: merchant.id,
      merchantStoreId: merchantStore.id,
      merchantStoreTerminalId: merchantStore.terminalId,
      userAccountId: userAccount.id,
      value: 1000,
    });

    expect(useResult.isSuccess).toBe(true);
    const chargeTransaction = useResult.successTransactions[0];

    if (!chargeTransaction) {
      throw new Error("チャージトランザクションが存在しません");
    }

    // チャージ取り消しを実行
    const invalidPaymentId = "owuerfaverhgbar";
    await expect(
      useCancelMerchant({
        type: "valuegateway",
        methodType: null,
        merchantId: merchant.id,
        merchantStoreId: merchantStore.id,
        merchantStoreTerminalId: merchantStore.terminalId,
        userAccountId: userAccount.id,
        value: 1000,
        referencePaymentId: invalidPaymentId,
        valueReferenceTransactionId: chargeTransaction.id,
        valueTargetReqNo: chargeTransaction.reqNo ?? "",
        pointReferenceTransactionId: "",
        pointTargetReqNo: "",
      }),
    ).rejects.toThrow();
  });
});
