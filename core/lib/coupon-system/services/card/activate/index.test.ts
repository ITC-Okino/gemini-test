import { db, userAccountCards } from "@/db";
import { providerCardStocks } from "@/db/schema/provider";
import { generateTestCard } from "@/tests/generators/generate-test-card";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { eq } from "drizzle-orm";
import { describe, expect, test } from "vitest";
import { isFailedPaymentTransaction } from "../../../payment/executor";
import { paymentConnection } from "../../utils/connection";
import { activateCard } from "./index";

describe("activateCard", async () => {
  const userWithAccount = await generateTestUserWithAccount();
  const userAccount = userWithAccount.userAccount;

  const card1 = await generateTestCard();
  test("カードを有効化できる", async () => {
    const result = await activateCard({
      type: "valuecard",
      methodType: null,
      cardNo: card1.cardNo,
      pinCode: card1.pinCode,
      providerTerminalId: paymentConnection.providerTerminalId,
      userAccountId: userAccount.id,
    });

    // 決済が成功したことを確認
    expect(result.isSuccess).toBe(true);

    // 決済情報を確認
    expect(result.payment).toEqual(
      expect.objectContaining({
        type: "ACTIVATE",
        methodType: null,
        status: "SUCCESS",
        userAccountId: userAccount.id,
        providerTerminalId: paymentConnection.providerTerminalId,
      }),
    );

    // トランザクション情報を確認
    for (const transaction of result.successTransactions) {
      expect(transaction).toEqual(
        expect.objectContaining({
          type: "VALUE",
          status: "SUCCESS",
          operationType: "ACTIVATE",
          cardNo: card1.cardNo,
          providerTerminalId: paymentConnection.providerTerminalId,
          volume: 0,
          volumeType: "VALUE",
          valueUsed: 0,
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
    }

    // エラートランザクションが存在しないことを確認
    for (const transaction of result.errorTransactions) {
      expect(isFailedPaymentTransaction(transaction)).toBe(false);
    }

    // ロールバックは設定していないため存在しないことを確認
    for (const transaction of result.successRollbackTransactions) {
      expect(transaction).toBeUndefined();
    }
    for (const transaction of result.errorRollbackTransactions) {
      expect(transaction).toBeUndefined();
    }

    // DBでカードが紐づけられているかチェック
    const activatedCard = await db.query.userAccountCards.findFirst({
      where: eq(userAccountCards.userAccountId, userAccount.id),
    });

    expect(activatedCard).toBeDefined();
  });

  const user2WithAccount = await generateTestUserWithAccount();
  const user2Account = user2WithAccount.userAccount;
  test("既に有効化されているカードを有効化しようとした場合、エラーになる", async () => {
    const result = await activateCard({
      type: "valuecard",
      methodType: "CPM",
      cardNo: card1.cardNo,
      pinCode: card1.pinCode,
      providerTerminalId: paymentConnection.providerTerminalId,
      userAccountId: user2Account.id,
    });

    expect(result.isSuccess).toBe(false);

    expect(result.payment).toEqual(
      expect.objectContaining({
        type: "ACTIVATE",
        methodType: "CPM",
        status: "FAILED",
        providerTerminalId: paymentConnection.providerTerminalId,
        userAccountId: user2Account.id,
      }),
    );

    // 成功しているトランザクションが存在しないことを確認
    for (const transaction of result.successTransactions) {
      expect(transaction).toBeUndefined();
    }

    // エラートランザクションを確認
    for (const transaction of result.errorTransactions) {
      if (!transaction) continue;

      expect(transaction).toEqual(
        expect.objectContaining({
          type: "VALUE",
          status: "FAILED",
          operationType: "ACTIVATE",
          cardNo: card1.cardNo,
          providerTerminalId: paymentConnection.providerTerminalId,
          volume: 0,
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

      expect(typeof transaction.originalErrorCode).toBe("string");
      expect(typeof transaction.originalErrorMessage).toBe("string");
    }

    // ロールバックは設定していないため存在しないことを確認
    for (const transaction of result.successRollbackTransactions) {
      expect(transaction).toBeUndefined();
    }
    for (const transaction of result.errorRollbackTransactions) {
      expect(transaction).toBeUndefined();
    }

    // DBでカードが無効化されていることを確認
    const invalidCard = await db.query.providerCardStocks.findFirst({
      where: eq(providerCardStocks.cardNo, card1.cardNo),
    });

    expect(invalidCard?.invalid).toBe(true);
  });
});
