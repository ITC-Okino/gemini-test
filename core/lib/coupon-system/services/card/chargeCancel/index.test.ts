import { generateTestCard } from "@/tests/generators/generate-test-card";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { beforeAll, describe, expect, test } from "vitest";
import { isFailedPaymentTransaction } from "../../../payment/executor";
import { paymentConnection } from "../../utils/connection";
import { activateCard } from "../activate";
import { chargeCard } from "../charge";
import { ChargeCancelCard } from "./index";

describe("ChargeCancelCard", async () => {
  const merchant = await generateTestMerchant();
  const merchantStore = await generateTestMerchantStore({
    merchantId: merchant.id,
  });

  const userWithAccount = await generateTestUserWithAccount();
  const userAccount = userWithAccount.userAccount;

  // カードを生成
  const card = await generateTestCard();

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
  });

  test("基本バリューのチャージを取り消せる", async () => {
    // 事前にチャージを実行
    const chargeResult = await chargeCard({
      type: "valuecard",
      methodType: "MPM",
      cardNo: card.cardNo,
      pinCode: card.pinCode,
      merchantId: merchant.id,
      merchantStoreId: merchantStore.id,
      merchantStoreTerminalId: merchantStore.terminalId,
      userAccountId: userAccount.id,
      value: 1000,
    });

    expect(chargeResult.isSuccess).toBe(true);
    const chargeTransaction = chargeResult.successTransactions[0];

    if (!chargeTransaction) {
      throw new Error("チャージトランザクションが存在しません");
    }

    // チャージ取り消しを実行
    const result = await ChargeCancelCard({
      type: "valuecard",
      methodType: "MPM",
      cardNo: card.cardNo,
      pinCode: card.pinCode,
      merchantId: merchant.id,
      merchantStoreId: merchantStore.id,
      merchantStoreTerminalId: merchantStore.terminalId,
      userAccountId: userAccount.id,
      volume: 1000,
      volumeType: "VALUE",
      referencePaymentId: chargeResult.payment.id,
      referenceTransactionId: chargeTransaction.id,
      tranNo: chargeTransaction.tranNo ?? "",
    });

    // 取り消しが成功したことを確認
    expect(result.isSuccess).toBe(true);

    // 決済情報を確認
    expect(result.payment).toEqual(
      expect.objectContaining({
        type: "CHARGE_CANCEL",
        methodType: "MPM",
        status: "SUCCESS",
        merchantId: merchant.id,
        merchantStoreId: merchantStore.id,
        merchantStoreTerminalId: merchantStore.terminalId,
        userAccountId: userAccount.id,
        referencePaymentId: chargeResult.payment.id,
      }),
    );

    // トランザクション情報を確認
    const transaction = result.successTransactions[0];
    expect(transaction).toEqual(
      expect.objectContaining({
        type: "VALUE_CANCEL",
        status: "SUCCESS",
        operationType: "CHARGE_CANCEL",
        cardNo: card.cardNo,
        merchantId: merchant.id,
        merchantStoreId: merchantStore.id,
        merchantStoreTerminalId: merchantStore.terminalId,
        userAccountId: userAccount.id,
        volume: 1000,
        volumeType: "VALUE",
        valueUsed: 0,
        valueCharged: -1000,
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

    // ロールバックされていないことを確認
    for (const transaction of result.errorRollbackTransactions) {
      expect(transaction).toBeUndefined();
    }
  });

  test("ポイントのチャージを取り消せる", async () => {
    // 事前にチャージを実行
    const chargeResult = await chargeCard({
      type: "valuecard",
      methodType: "CPM",
      cardNo: card.cardNo,
      pinCode: card.pinCode,
      merchantId: merchant.id,
      merchantStoreId: merchantStore.id,
      merchantStoreTerminalId: merchantStore.terminalId,
      userAccountId: userAccount.id,
      point: 1000,
    });

    expect(chargeResult.isSuccess).toBe(true);
    const chargeTransaction = chargeResult.successTransactions[0];

    if (!chargeTransaction) {
      throw new Error("チャージトランザクションが存在しません");
    }

    // チャージ取り消しを実行
    const result = await ChargeCancelCard({
      type: "valuecard",
      methodType: null,
      cardNo: card.cardNo,
      pinCode: card.pinCode,
      merchantId: merchant.id,
      merchantStoreId: merchantStore.id,
      merchantStoreTerminalId: merchantStore.terminalId,
      userAccountId: userAccount.id,
      volume: 1000,
      volumeType: "POINT",
      referencePaymentId: chargeResult.payment.id,
      referenceTransactionId: chargeTransaction.id,
      tranNo: chargeTransaction.tranNo ?? "",
    });

    // 取り消しが成功したことを確認
    expect(result.isSuccess).toBe(true);

    // 決済情報を確認
    expect(result.payment).toEqual(
      expect.objectContaining({
        type: "CHARGE_CANCEL",
        methodType: null,
        status: "SUCCESS",
        merchantId: merchant.id,
        merchantStoreId: merchantStore.id,
        merchantStoreTerminalId: merchantStore.terminalId,
        userAccountId: userAccount.id,
        referencePaymentId: chargeResult.payment.id,
      }),
    );

    // トランザクション情報を確認
    const transaction = result.successTransactions[0];
    expect(transaction).toEqual(
      expect.objectContaining({
        type: "POINT_CANCEL",
        status: "SUCCESS",
        operationType: "CHARGE_CANCEL",
        cardNo: card.cardNo,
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
        pointUsed: 0,
        pointCharged: -1000,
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

    // ロールバックされていないことを確認
    for (const transaction of result.errorRollbackTransactions) {
      expect(transaction).toBeUndefined();
    }
  });

  test("存在しないカード番号の場合はエラーになる", async () => {
    // 事前にチャージを実行して参照用の決済IDとトランザクションIDを取得
    const chargeResult = await chargeCard({
      type: "valuecard",
      methodType: "CPM",
      cardNo: card.cardNo,
      pinCode: card.pinCode,
      merchantId: merchant.id,
      merchantStoreId: merchantStore.id,
      merchantStoreTerminalId: merchantStore.terminalId,
      userAccountId: userAccount.id,
      value: 1000,
    });

    const chargeTransaction = chargeResult.successTransactions[0];
    if (!chargeTransaction) {
      throw new Error("チャージトランザクションが存在しません");
    }

    const invalidCardNo = "1111222233334444"; // 存在しないカード番号

    const result = await ChargeCancelCard({
      type: "valuecard",
      methodType: "CPM",
      cardNo: invalidCardNo,
      pinCode: card.pinCode,
      merchantId: merchant.id,
      merchantStoreId: merchantStore.id,
      merchantStoreTerminalId: merchantStore.terminalId,
      userAccountId: userAccount.id,
      volume: 1000,
      volumeType: "VALUE",
      referencePaymentId: chargeResult.payment.id,
      referenceTransactionId: chargeTransaction.id,
      tranNo: chargeTransaction.tranNo ?? "",
    });

    // 取り消しが失敗したことを確認
    expect(result.isSuccess).toBe(false);

    // 決済情報を確認
    expect(result.payment).toEqual(
      expect.objectContaining({
        type: "CHARGE_CANCEL",
        methodType: "CPM",
        status: "FAILED",
        merchantId: merchant.id,
        merchantStoreId: merchantStore.id,
        merchantStoreTerminalId: merchantStore.terminalId,
        userAccountId: userAccount.id,
      }),
    );

    // 成功したトランザクションがないことを確認
    for (const transaction of result.successTransactions) {
      expect(transaction).toBeUndefined();
    }

    // エラートランザクションを確認
    const errorTransaction = result.errorTransactions[0];
    expect(errorTransaction).toEqual(
      expect.objectContaining({
        type: "VALUE_CANCEL",
        status: "FAILED",
        operationType: "CHARGE_CANCEL",
        cardNo: invalidCardNo,
        merchantStoreTerminalId: merchantStore.terminalId,
        volume: 1000,
        volumeType: "VALUE",
        valueUsed: 0,
        valueCharged: 0,
        valueBalance: 0,
        valueIncentive: 0,
        pointUsed: 0,
        pointCharged: 0,
        pointBalance: 0,
        pointIncentive: 0,
      }),
    );
    expect(typeof errorTransaction?.originalErrorCode).toBe("string");
    expect(typeof errorTransaction?.originalErrorMessage).toBe("string");

    // 処理が１つのみのため、ロールバックはない
    for (const transaction of result.successRollbackTransactions) {
      expect(transaction).toBeUndefined();
    }
    for (const transaction of result.errorRollbackTransactions) {
      expect(transaction).toBeUndefined();
    }
  });

  test("決済IDが存在しない場合はエラーになる", async () => {
    // 事前にチャージを実行
    const chargeResult = await chargeCard({
      type: "valuecard",
      methodType: null,
      cardNo: card.cardNo,
      pinCode: card.pinCode,
      merchantId: merchant.id,
      merchantStoreId: merchantStore.id,
      merchantStoreTerminalId: merchantStore.terminalId,
      userAccountId: userAccount.id,
      value: 1000,
    });

    expect(chargeResult.isSuccess).toBe(true);
    const chargeTransaction = chargeResult.successTransactions[0];

    if (!chargeTransaction) {
      throw new Error("チャージトランザクションが存在しません");
    }

    // チャージ取り消しを実行
    const invalidPaymentId = "owuerfaverhgbar";
    await expect(
      ChargeCancelCard({
        type: "valuecard",
        methodType: null,
        cardNo: card.cardNo,
        pinCode: card.pinCode,
        merchantId: merchant.id,
        merchantStoreId: merchantStore.id,
        merchantStoreTerminalId: merchantStore.terminalId,
        userAccountId: userAccount.id,
        volume: 1000,
        volumeType: "VALUE",
        referencePaymentId: invalidPaymentId,
        referenceTransactionId: chargeTransaction.id,
        tranNo: chargeTransaction.tranNo ?? "",
      }),
    ).rejects.toThrow();
  });
});
