import { getId } from "@/core/lib/utils/id";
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
import { chargeCancelMerchant } from "./index";

describe("ChargeCancelMerchant", async () => {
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

  test("基本バリューのチャージを取り消せる", async () => {
    // 事前にチャージを実行
    const chargeResult = await chargeMerchant({
      type: "valuegateway",
      methodType: "MPM",
      cardToken,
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
    const result = await chargeCancelMerchant({
      type: "valuegateway",
      methodType: "MPM",
      merchantId: merchant.id,
      merchantStoreId: merchantStore.id,
      merchantStoreTerminalId: merchantStore.terminalId,
      userAccountId: userAccount.id,
      volume: 1000,
      volumeType: "VALUE",
      referencePaymentId: chargeResult.payment.id,
      referenceTransactionId: chargeTransaction.id,
      targetReqNo: chargeTransaction.reqNo ?? "",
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
    for (const transaction of result.errorRollbackTransactions) {
      expect(transaction).toBeUndefined();
    }
  });

  test("ポイントのチャージを取り消せる", async () => {
    // 事前にチャージを実行
    const chargeResult = await chargeMerchant({
      type: "valuegateway",
      methodType: "CPM",
      cardToken,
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
    const result = await chargeCancelMerchant({
      type: "valuegateway",
      methodType: null,
      merchantId: merchant.id,
      merchantStoreId: merchantStore.id,
      merchantStoreTerminalId: merchantStore.terminalId,
      userAccountId: userAccount.id,
      volume: 1000,
      volumeType: "POINT",
      referencePaymentId: chargeResult.payment.id,
      referenceTransactionId: chargeTransaction.id,
      targetReqNo: chargeTransaction.reqNo ?? "",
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
    for (const transaction of result.errorRollbackTransactions) {
      expect(transaction).toBeUndefined();
    }
  });

  test("存在しない取引番号の場合はエラーになる", async () => {
    // 返品を実行
    await expect(
      chargeCancelMerchant({
        type: "valuegateway",
        methodType: null,
        merchantId: merchant.id,
        merchantStoreId: merchantStore.id,
        merchantStoreTerminalId: merchantStore.terminalId,
        userAccountId: userAccount.id,
        volume: 100,
        volumeType: "VALUE",
        referencePaymentId: getId(),
        referenceTransactionId: getId(),
        targetReqNo: "0000",
      }),
    ).rejects.toThrow();
  });
});
