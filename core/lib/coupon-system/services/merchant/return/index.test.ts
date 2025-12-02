import { getId } from "@/core/lib/utils/id";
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
import { returnMerchant } from "./index";

describe("returnMerchant", async () => {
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
  });

  test("基本バリューの利用を返品できる", async () => {
    // 事前に利用を実行
    const useResult = await useMerchant({
      type: "valuegateway",
      methodType: "MPM",
      cardToken,
      merchantId: merchant.id,
      merchantStoreId: merchantStore.id,
      merchantStoreTerminalId: merchantStore.terminalId,
      userAccountId: userAccount.id,
      value: 100,
    });

    const useTransaction = useResult.successTransactions[0];

    if (!useTransaction) {
      throw new Error("利用トランザクションが存在しません");
    }

    // 返品を実行
    const result = await returnMerchant({
      type: "valuegateway",
      methodType: "MPM",
      merchantId: merchant.id,
      merchantStoreId: merchantStore.id,
      merchantStoreTerminalId: merchantStore.terminalId,
      userAccountId: userAccount.id,
      volume: 100,
      volumeType: "VALUE",
      referencePaymentId: useResult.payment.id,
      referenceTransactionId: useTransaction.id,
      targetReqNo: useTransaction.reqNo ?? "",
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

  test("存在しない取引番号の場合はエラーになる", async () => {
    // 返品を実行
    await expect(
      returnMerchant({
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
