import { generateTestCard } from "@/tests/generators/generate-test-card";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { beforeAll, describe, expect, test } from "vitest";
import { isFailedPaymentTransaction } from "../../../payment/executor";
import { activateCard } from "../../card/activate";
import { paymentConnection } from "../../utils/connection";
import { chargeMerchant } from "../charge";
import { tokenization } from "../tokenization";
import { useMerchant } from "./index";

describe("useMerchant", async () => {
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

    // 有効化したカードのトークン化
    const tokenizationResult = await tokenization({
      type: "valuegateway-token",
      cardNo: card.cardNo,
    });

    cardToken = tokenizationResult.result.token;

    // テスト用の残高をチャージ
    await chargeMerchant({
      type: "valuegateway",
      methodType: "CPM",
      cardToken,
      merchantId: merchant.id,
      merchantStoreId: merchantStore.id,
      merchantStoreTerminalId: merchantStore.terminalId,
      userAccountId: userAccount.id,
      value: 10000,
      point: 10000,
    });
  });

  test("現金のみを使用できる", async () => {
    const result = await useMerchant({
      type: "valuegateway",
      methodType: "MPM",
      cardToken,
      merchantId: merchant.id,
      merchantStoreId: merchantStore.id,
      merchantStoreTerminalId: merchantStore.terminalId,
      userAccountId: userAccount.id,
      value: 1000,
    });

    // 決済が成功したことを確認
    expect(result.isSuccess).toBe(true);

    // 決済情報を確認
    expect(result.payment).toEqual(
      expect.objectContaining({
        type: "USE",
        methodType: "MPM",
        status: "SUCCESS",
        merchantId: merchant.id,
        merchantStoreId: merchantStore.id,
        merchantStoreTerminalId: merchantStore.terminalId,
        userAccountId: userAccount.id,
      }),
    );

    // トランザクション情報を確認
    const valueTransaction = result.successTransactions[0];
    expect(valueTransaction).toEqual(
      expect.objectContaining({
        type: "VALUE",
        status: "SUCCESS",
        operationType: "USE",
        merchantId: merchant.id,
        merchantStoreId: merchantStore.id,
        merchantStoreTerminalId: merchantStore.terminalId,
        userAccountId: userAccount.id,
        volume: 1000,
        volumeType: "VALUE",
        valueUsed: 1000,
        valueCharged: 0,
        valueBalance: 9000,
        valueIncentive: 0,
        pointUsed: 0,
        pointCharged: 0,
        pointBalance: 10000,
        pointIncentive: 0,
        originalErrorCode: null,
        originalErrorMessage: null,
      }),
    );

    // １つ目以外は成功したトランザクションがないことを確認
    for (const transaction of result.successTransactions.slice(1)) {
      expect(transaction).toBeUndefined();
    }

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

  test("ポイントのみを使用できる", async () => {
    const result = await useMerchant({
      type: "valuegateway",
      methodType: null,
      cardToken,
      merchantId: merchant.id,
      merchantStoreId: merchantStore.id,
      merchantStoreTerminalId: merchantStore.terminalId,
      userAccountId: userAccount.id,
      point: 1000,
    });

    // 決済が成功したことを確認
    expect(result.isSuccess).toBe(true);

    // 決済情報を確認
    expect(result.payment).toEqual(
      expect.objectContaining({
        type: "USE",
        methodType: null,
        status: "SUCCESS",
        merchantId: merchant.id,
        merchantStoreId: merchantStore.id,
        merchantStoreTerminalId: merchantStore.terminalId,
        userAccountId: userAccount.id,
      }),
    );

    // トランザクション情報を確認
    const pointTransaction = result.successTransactions[0];
    expect(pointTransaction).toEqual(
      expect.objectContaining({
        type: "POINT",
        status: "SUCCESS",
        operationType: "USE",
        merchantId: merchant.id,
        merchantStoreId: merchantStore.id,
        merchantStoreTerminalId: merchantStore.terminalId,
        userAccountId: userAccount.id,
        volume: 1000,
        volumeType: "POINT",
        valueUsed: 0,
        valueCharged: 0,
        valueBalance: 9000,
        valueIncentive: 0,
        pointUsed: 1000,
        pointCharged: 0,
        pointBalance: 9000,
        pointIncentive: 0,
        originalErrorCode: null,
        originalErrorMessage: null,
      }),
    );

    // １つ目以外は成功したトランザクションがないことを確認
    for (const transaction of result.successTransactions.slice(1)) {
      expect(transaction).toBeUndefined();
    }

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

  test("現金とポイントを同時に使用できる", async () => {
    const result = await useMerchant({
      type: "valuegateway",
      methodType: "CPM",
      cardToken,
      merchantId: merchant.id,
      merchantStoreId: merchantStore.id,
      merchantStoreTerminalId: merchantStore.terminalId,
      userAccountId: userAccount.id,
      value: 1000,
      point: 1000,
    });

    // 決済が成功したことを確認
    expect(result.isSuccess).toBe(true);

    // 決済情報を確認
    expect(result.payment).toEqual(
      expect.objectContaining({
        type: "USE",
        methodType: "CPM",
        status: "SUCCESS",
        merchantId: merchant.id,
        merchantStoreId: merchantStore.id,
        merchantStoreTerminalId: merchantStore.terminalId,
        userAccountId: userAccount.id,
      }),
    );

    // トランザクション情報を確認
    const pointTransaction = result.successTransactions[0];
    expect(pointTransaction).toEqual(
      expect.objectContaining({
        type: "POINT",
        status: "SUCCESS",
        operationType: "USE",
        merchantId: merchant.id,
        merchantStoreId: merchantStore.id,
        merchantStoreTerminalId: merchantStore.terminalId,
        userAccountId: userAccount.id,
        volume: 1000,
        volumeType: "POINT",
        valueUsed: 0,
        valueCharged: 0,
        valueBalance: 9000,
        valueIncentive: 0,
        pointUsed: 1000,
        pointCharged: 0,
        pointBalance: 8000,
        pointIncentive: 0,
        originalErrorCode: null,
        originalErrorMessage: null,
      }),
    );

    // ２つ目のトランザクションを確認
    const valueTransaction = result.successTransactions[1];
    expect(valueTransaction).toEqual(
      expect.objectContaining({
        type: "VALUE",
        status: "SUCCESS",
        operationType: "USE",
        merchantId: merchant.id,
        merchantStoreId: merchantStore.id,
        merchantStoreTerminalId: merchantStore.terminalId,
        userAccountId: userAccount.id,
        volume: 1000,
        volumeType: "VALUE",
        valueUsed: 1000,
        valueCharged: 0,
        valueBalance: 8000,
        valueIncentive: 0,
        pointUsed: 0,
        pointCharged: 0,
        pointBalance: 8000,
        pointIncentive: 0,
        originalErrorCode: null,
        originalErrorMessage: null,
      }),
    );

    // ２つ目以降は成功したトランザクションがないことを確認
    for (const transaction of result.successTransactions.slice(2)) {
      expect(transaction).toBeUndefined();
    }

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

  // 現金が使用できない場合のケースは、ロールバックのテストで担保している
  test("ポイントが使用できない場合はエラーになる", async () => {
    const invalidCardToken = "000000000000000000000000";

    const result = await useMerchant({
      type: "valuegateway",
      methodType: "MPM",
      cardToken: invalidCardToken,
      merchantId: merchant.id,
      merchantStoreId: merchantStore.id,
      merchantStoreTerminalId: merchantStore.terminalId,
      userAccountId: userAccount.id,
      point: 1000,
    });

    // 決済が失敗したことを確認
    expect(result.isSuccess).toBe(false);

    // 決済情報を確認
    expect(result.payment).toEqual(
      expect.objectContaining({
        type: "USE",
        methodType: "MPM",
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
    const pointErrorTransaction = result.errorTransactions[0];
    expect(pointErrorTransaction).toEqual(
      expect.objectContaining({
        type: "POINT",
        status: "FAILED",
        operationType: "USE",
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
        pointCharged: 0,
        pointBalance: 0,
        pointIncentive: 0,
      }),
    );
    expect(typeof pointErrorTransaction?.originalErrorCode).toBe("string");
    expect(typeof pointErrorTransaction?.originalErrorMessage).toBe("string");

    // 処理が１つ（現金）のみのため、ロールバックはない
    for (const transaction of result.successRollbackTransactions) {
      expect(transaction).toBeUndefined();
    }
    for (const transaction of result.errorRollbackTransactions) {
      expect(transaction).toBeUndefined();
    }
  });

  test("最初の使用が失敗した場合はロールバックされる", async () => {
    const result = await useMerchant({
      type: "valuegateway",
      methodType: "CPM",
      cardToken,
      merchantId: merchant.id,
      merchantStoreId: merchantStore.id,
      merchantStoreTerminalId: merchantStore.terminalId,
      userAccountId: userAccount.id,
      value: true as unknown as number,
      point: 1,
    });

    // 決済が失敗したことを確認
    expect(result.isSuccess).toBe(false);

    // 決済情報の確認
    expect(result.payment).toEqual(
      expect.objectContaining({
        type: "USE",
        methodType: "CPM",
        status: "FAILED",
        merchantId: merchant.id,
        merchantStoreId: merchantStore.id,
        merchantStoreTerminalId: merchantStore.terminalId,
        userAccountId: userAccount.id,
      }),
    );

    // ポイントの使用は成功していることを確認
    const pointTransaction = result.successTransactions[0];
    expect(pointTransaction).toEqual(
      expect.objectContaining({
        type: "POINT",
        status: "SUCCESS",
        operationType: "USE",
        merchantId: merchant.id,
        merchantStoreId: merchantStore.id,
        merchantStoreTerminalId: merchantStore.terminalId,
        userAccountId: userAccount.id,
        volume: 1,
        volumeType: "POINT",
        valueUsed: 0,
        valueCharged: 0,
        valueBalance: 8000,
        valueIncentive: 0,
        pointUsed: 1,
        pointCharged: 0,
        pointBalance: 7999,
        pointIncentive: 0,
        originalErrorCode: null,
        originalErrorMessage: null,
      }),
    );

    // 現金の使用は成功していないことを確認
    const valueTransaction = result.successTransactions[1];
    expect(valueTransaction).toBeUndefined();

    // ２つ目以降のトランザクションは存在しないことを確認
    for (const transaction of result.successTransactions.slice(2)) {
      expect(transaction).toBeUndefined();
    }

    // ポイントの使用は失敗に存在しないことを確認
    const pointErrorTransaction = result.errorTransactions[0];
    expect(pointErrorTransaction).toBeUndefined();

    // 現金の使用は失敗していることを確認
    const valueErrorTransaction = result.errorTransactions[1];
    expect(valueErrorTransaction).toEqual(
      expect.objectContaining({
        type: "VALUE",
        status: "FAILED",
        merchantId: merchant.id,
        merchantStoreId: merchantStore.id,
        merchantStoreTerminalId: merchantStore.terminalId,
        userAccountId: userAccount.id,
      }),
    );
    expect(typeof valueErrorTransaction?.originalErrorCode).toBe("string");
    expect(typeof valueErrorTransaction?.originalErrorMessage).toBe("string");

    // ２つ目以降のエラートランザクションは存在しないことを確認
    for (const transaction of result.errorTransactions.slice(2)) {
      expect(transaction).toBeUndefined();
    }

    // ポイントの使用のロールバックを確認
    const pointRollbackTransaction = result.successRollbackTransactions[0];
    expect(pointRollbackTransaction).toEqual(
      expect.objectContaining({
        type: "POINT_CANCEL",
        status: "SUCCESS",
        operationType: "USE_CANCEL",
        merchantId: merchant.id,
        merchantStoreId: merchantStore.id,
        merchantStoreTerminalId: merchantStore.terminalId,
        userAccountId: userAccount.id,
        volume: 1,
        volumeType: "POINT",
        valueUsed: 0,
        valueCharged: 0,
        valueBalance: 8000,
        valueIncentive: 0,
        pointUsed: -1,
        pointCharged: 0,
        pointBalance: 8000,
        pointIncentive: 0,
      }),
    );

    // １つ目以降のロールバックトランザクションは存在しないことを確認
    for (const transaction of result.successRollbackTransactions.slice(1)) {
      expect(transaction).toBeUndefined();
    }

    // エラーロールバックは存在しないことを確認
    for (const transaction of result.errorRollbackTransactions) {
      expect(transaction).toBeUndefined();
    }
  });
});
