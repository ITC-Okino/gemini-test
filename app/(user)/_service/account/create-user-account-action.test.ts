import { afterAll, describe, expect, it, vi } from "vitest";

import { db } from "@/db";
import {
  paymentTransactions,
  payments,
  providerCardStocks,
  userAccountCards,
  userAccounts,
} from "@/db/schema";
import { generateTestCardNo } from "@/tests/generators/generate-test-card-no";
import { generateTestUser } from "@/tests/generators/generate-test-user";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { createUserAccountAction } from "./create-user-account-action";
import type { CreateUserAccountModelType } from "./models";

describe("createUserAccountAction", { sequential: true }, () => {
  afterAll(() => {
    // モックのリセット
    vi.resetAllMocks();
  });

  it("正常にユーザーアカウントが作成される", async () => {
    // テストユーザーの生成
    const testUser = await generateTestUser();
    mockCheckCurrentUser(testUser);

    // テスト用のカードデータを作成
    await db.insert(providerCardStocks).values([
      {
        invalid: false,
        activated: false,
        cardNo: generateTestCardNo(),
        pinCode: "1234",
      },
      {
        invalid: false,
        activated: false,
        cardNo: generateTestCardNo(),
        pinCode: "1234",
      },
    ]);

    const testData: CreateUserAccountModelType = {
      name: "テスト太郎",
      kana: "てすとたろう",
      address: {
        zip: "1234567",
        prefecture: "01",
        city: "テスト市",
        address1: "テスト町1-1-1",
      },
      tel: "0123456789",
      dateOfBirth: {
        year: 1990,
        month: 1,
        day: 1,
      },
      gender: "MAN",
      agreeToTerms: true,
    };

    const result = await createUserAccountAction({ data: testData });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
    expect(result.data).toBeDefined();
    expect(result.data?.id).toBeDefined();

    // データベースに正しく保存されたか確認
    const { UserAccount: savedAccount, UserAccountCard: savedAccountCard } =
      await db
        .select()
        .from(userAccounts)
        .where(eq(userAccounts.id, result.data!.id))
        .innerJoin(
          userAccountCards,
          eq(userAccounts.id, userAccountCards.userAccountId),
        )
        .limit(1)
        .then((rows) => rows[0]);

    expect(savedAccount).toBeDefined();
    expect(savedAccount.name).toBe(testData.name);
    expect(savedAccount.kana).toBe(testData.kana);
    expect(savedAccount.zip).toBe(testData.address.zip);
    expect(savedAccount.prefecture).toBe(testData.address.prefecture);
    expect(savedAccount.city).toBe(testData.address.city);
    expect(savedAccount.address1).toBe(testData.address.address1);
    expect(savedAccount.tel).toBe(testData.tel);
    expect(savedAccount.dateOfBirth).toBe("19900101");
    expect(savedAccount.gender).toBe(testData.gender);
    expect(savedAccount.userId).toBe(testUser.id);
    expect(savedAccountCard).toBeDefined();
    expect(savedAccountCard.cardNo).toBeDefined();
    expect(savedAccountCard.pinCode).toBeDefined();

    // カードがアクティベートされてるか確認
    const [activatedCard] = await db
      .select()
      .from(providerCardStocks)
      .where(eq(providerCardStocks.cardNo, savedAccountCard.cardNo))
      .limit(1);
    expect(activatedCard?.activated).toBe(true);

    // payment と paymentTransaction が userAccountId に紐づいているか確認
    const relatedPayments = await db
      .select()
      .from(payments)
      .where(eq(payments.userAccountId, result.data!.id));

    expect(relatedPayments.length).toBeGreaterThanOrEqual(1);
    expect(relatedPayments[0].userAccountId).toBe(result.data!.id);

    const relatedTransactions = await db
      .select()
      .from(paymentTransactions)
      .where(eq(paymentTransactions.userAccountId, result.data!.id));

    expect(relatedTransactions.length).toBeGreaterThanOrEqual(1);
    expect(relatedTransactions[0].userAccountId).toBe(result.data!.id);
  });
});
