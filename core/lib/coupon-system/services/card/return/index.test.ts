import { generateTestCard } from "@/tests/generators/generate-test-card";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { beforeAll, describe, expect, test } from "vitest";
import { isFailedPaymentTransaction } from "../../../payment/executor";
import { paymentConnection } from "../../utils/connection";
import { activateCard } from "../activate";
import { useCard } from "../use";
import { returnCard } from "./index";

describe("returnCard", async () => {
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

  test("基本バリューの利用を返品できる", async () => {
    // 事前に利用を実行
    const useResult = await useCard({
      type: "valuecard",
      methodType: "MPM",
      cardNo: card.cardNo,
      pinCode: card.pinCode,
      merchantId: merchant.id,
      merchantStoreId: merchantStore.id,
      providerTerminalId: paymentConnection.providerTerminalId,
      userAccountId: userAccount.id,
      value: 100,
    });

    const useTransaction = useResult.successTransactions[0];

    if (!useTransaction) {
      throw new Error("利用トランザクションが存在しません");
    }

    // 返品を実行
    const result = await returnCard({
      type: "valuecard",
      methodType: "MPM",
      cardNo: card.cardNo,
      pinCode: card.pinCode,
      merchantId: merchant.id,
      merchantStoreId: merchantStore.id,
      merchantStoreTerminalId: merchantStore.terminalId,
      userAccountId: userAccount.id,
      volume: 100,
      volumeType: "VALUE",
      referencePaymentId: useResult.payment.id,
      referenceTransactionId: useTransaction.id,
      tranNo: useTransaction.tranNo ?? "",
    });

    expect(result.isSuccess).toBe(true);

    // 決済情報を確認
    expect(result.payment).toEqual(
      expect.objectContaining({
        type: "RETURN",
        methodType: "MPM",
        status: "SUCCESS",
        merchantId: merchant.id,
        merchantStoreId: merchantStore.id,
        merchantStoreTerminalId: merchantStore.terminalId,
        referencePaymentId: useResult.payment.id,
      }),
    );

    // トランザクション情報を確認
    const transaction = result.successTransactions[0];
    expect(transaction).toEqual(
      expect.objectContaining({
        type: "VALUE_CANCEL",
        status: "SUCCESS",
        operationType: "RETURN",
        cardNo: card.cardNo,
        merchantId: merchant.id,
        merchantStoreId: merchantStore.id,
        merchantStoreTerminalId: merchantStore.terminalId,
        userAccountId: userAccount.id,
        volume: 100,
        volumeType: "VALUE",
        valueUsed: -100,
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

    // ロールバックされていないことを確認
    for (const transaction of result.errorRollbackTransactions) {
      expect(transaction).toBeUndefined();
    }
  });

  test("存在しないカード番号の場合はエラーになる", async () => {
    // 事前に利用を実行
    const useResult = await useCard({
      type: "valuecard",
      methodType: null,
      cardNo: card.cardNo,
      pinCode: card.pinCode,
      merchantId: merchant.id,
      merchantStoreId: merchantStore.id,
      providerTerminalId: paymentConnection.providerTerminalId,
      userAccountId: userAccount.id,
      value: 100,
    });

    const useTransaction = useResult.successTransactions[0];

    if (!useTransaction) {
      throw new Error("利用トランザクションが存在しません");
    }

    const invalidCardNo = "1111222233334444"; // 存在しないカード番号

    // 返品を実行
    const result = await returnCard({
      type: "valuecard",
      methodType: null,
      cardNo: invalidCardNo,
      pinCode: card.pinCode,
      merchantId: merchant.id,
      merchantStoreId: merchantStore.id,
      merchantStoreTerminalId: merchantStore.terminalId,
      userAccountId: userAccount.id,
      volume: 100,
      volumeType: "VALUE",
      referencePaymentId: useResult.payment.id,
      referenceTransactionId: useTransaction.id,
      tranNo: useTransaction.tranNo ?? "",
    });

    // 取り消しが失敗したことを確認
    expect(result.isSuccess).toBe(false);

    // 決済情報を確認
    expect(result.payment).toEqual(
      expect.objectContaining({
        type: "RETURN",
        status: "FAILED",
        merchantId: merchant.id,
        merchantStoreId: merchantStore.id,
        merchantStoreTerminalId: merchantStore.terminalId,
        referencePaymentId: useResult.payment.id,
      }),
    );

    // 成功したトランザクションがないことを確認
    for (const transaction of result.successTransactions) {
      expect(transaction).toBeUndefined();
    }

    // トランザクション情報を確認
    const transaction = result.errorTransactions[0];
    expect(transaction).toEqual(
      expect.objectContaining({
        type: "VALUE_CANCEL",
        status: "FAILED",
        operationType: "RETURN",
        cardNo: invalidCardNo,
        merchantId: merchant.id,
        merchantStoreId: merchantStore.id,
        merchantStoreTerminalId: merchantStore.terminalId,
        userAccountId: userAccount.id,
        volume: 100,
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

    // 処理が１つのみのため、ロールバックはない
    for (const transaction of result.successRollbackTransactions) {
      expect(transaction).toBeUndefined();
    }
    for (const transaction of result.errorRollbackTransactions) {
      expect(transaction).toBeUndefined();
    }
  });

  test("決済IDが存在しない場合はエラーになる", async () => {
    // 事前に利用を実行
    const useResult = await useCard({
      type: "valuecard",
      methodType: "CPM",
      cardNo: card.cardNo,
      pinCode: card.pinCode,
      merchantId: merchant.id,
      merchantStoreId: merchantStore.id,
      providerTerminalId: paymentConnection.providerTerminalId,
      userAccountId: userAccount.id,
      value: 100,
    });

    expect(useResult.isSuccess).toBe(true);
    const useTransaction = useResult.successTransactions[0];

    if (!useTransaction) {
      throw new Error("利用トランザクションが存在しません");
    }

    // 返品を実行
    await expect(
      returnCard({
        type: "valuecard",
        methodType: "CPM",
        cardNo: card.cardNo,
        pinCode: card.pinCode,
        merchantId: merchant.id,
        merchantStoreId: merchantStore.id,
        merchantStoreTerminalId: merchantStore.terminalId,
        userAccountId: userAccount.id,
        volume: 100,
        volumeType: "VALUE",
        referencePaymentId: "invalidPaymentId",
        referenceTransactionId: useTransaction.id,
        tranNo: useTransaction.tranNo ?? "",
      }),
    ).rejects.toThrow();
  });
});
