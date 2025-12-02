import mockCheckUserWithAccount from "@/app/(user)/_service/provider/mock/mock-check-user-with-account";
import { generateTestUserWithAccountAndCard } from "@/app/(user)/_test/generate-test-user-with-account-and-card";
import { PaymentTransactionTypeOptions, PaymentTypeOptions } from "@/db/enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestPaymentsWithTransactions } from "@/tests/generators/generate-test-payment-with-transaction";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { listPaymentHistories } from "./list-payment-histories";

describe("listPaymentHistories", async () => {
  let testUserWithAccount: Awaited<
    ReturnType<typeof generateTestUserWithAccountAndCard>
  >;
  let testUserAccount: (typeof testUserWithAccount)["userAccount"];
  let merchant: Awaited<ReturnType<typeof generateTestMerchant>>;
  let merchantStore: Awaited<ReturnType<typeof generateTestMerchantStore>>;

  const pointIncentive = 100;

  beforeAll(async () => {
    // テスト用のアカウントデータを作成
    testUserWithAccount = await generateTestUserWithAccountAndCard();
    testUserAccount = testUserWithAccount.userAccount;

    // テスト用の加盟店データを作成
    merchant = await generateTestMerchant();

    // テスト用の店舗データを作成
    merchantStore = await generateTestMerchantStore({
      merchantId: merchant.id,
    });

    // テスト用の決済データを作成
    await generateTestPaymentsWithTransactions(
      3, // PaymentTypeOptions.lengthから固定値に変更
      (index) => ({
        merchantId: merchant.id,
        userAccountId: testUserAccount.id,
        merchantStoreId: merchantStore.id,
        merchantStoreTerminalId: merchantStore.terminalId,
        type: PaymentTypeOptions[index % PaymentTypeOptions.length],
        transactionLength: 2, // PaymentTransactionTypeOptions.lengthから固定値に変更
        valueBalance: 300,
        transactions: (index) => ({
          type: PaymentTransactionTypeOptions[
            index % PaymentTransactionTypeOptions.length
          ],
          pointIncentive: pointIncentive,
        }),
      }),
    );
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("ユーザーの決済履歴一覧を正常に取得できること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);
    const result = await listPaymentHistories();

    expect(result.length).toBeGreaterThanOrEqual(2);
    expect(result[0]).toMatchObject({
      id: expect.any(String),
      type: expect.any(String),
      price: expect.any(Number),
      tranAt: expect.any(Date),
      pointIncentive: pointIncentive * 2,
      valueBalance: expect.any(Number),
      merchantStore: expect.any(Object),
      pointEvent: expect.any(Object) || null,
      pointReward: expect.any(Object) || null,
    });
  });

  it("フィルターを指定して決済履歴を取得できること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    const result = await listPaymentHistories({
      filter: { types: ["CHARGE"] },
    });

    expect(result.every((p) => ["CHARGE"].includes(p.type))).toBe(true);
  });

  it("複数のフィルターを指定して決済履歴を取得できること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    const result = await listPaymentHistories({
      filter: { types: ["CHARGE", "USE"] },
    });

    expect(result.length).toBeGreaterThan(0);
    expect(result.every((p) => ["USE", "CHARGE"].includes(p.type))).toBe(true);
  });

  it("年月フィルターを指定して決済履歴を取得できること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    const currentYearMonth = new Date().toISOString().slice(0, 7);
    const result = await listPaymentHistories({
      filter: {
        year: new Date().getFullYear(),
        month: new Date().getMonth() + 1,
      },
    });

    expect(result.length).toBeGreaterThan(0);
    for (const payment of result) {
      expect(payment.tranAt.toISOString().startsWith(currentYearMonth)).toBe(
        true,
      );
    }
  });

  it("年月と決済種別フィルターを組み合わせて決済履歴を取得できること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    const currentYearMonth = new Date().toISOString().slice(0, 7);
    const result = await listPaymentHistories({
      filter: {
        year: new Date().getFullYear(),
        month: new Date().getMonth() + 1,
        types: ["USE"],
      },
    });

    expect(result.length).toBeGreaterThan(0);
    for (const payment of result) {
      // 指定した年月の履歴であることを確認
      expect(payment.tranAt.toISOString().startsWith(currentYearMonth)).toBe(
        true,
      );
      // チャージ系の履歴であることを確認
      expect(["USE"].includes(payment.type)).toBe(true);
    }
  });

  it("異なるユーザーの決済履歴を取得できないこと", async () => {
    const anotherUser = await generateTestUserWithAccount({});
    mockCheckUserWithAccount(anotherUser);

    const result = await listPaymentHistories();
    expect(result).toHaveLength(0);
  });
});
