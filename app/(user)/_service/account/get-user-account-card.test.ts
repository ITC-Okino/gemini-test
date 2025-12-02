import { db, userAccountCards } from "@/db";
import { generateTestCardNo } from "@/tests/generators/generate-test-card-no";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { afterAll, describe, expect, it, vi } from "vitest";
import mockGetUserWithAccount from "../provider/mock/mock-get-user-with-account";
import { getUserAccountCard } from "./get-user-account-card";

describe("getUserAccountCard", async () => {
  // テストアカウントユーザーの生成
  const testUserWithAccount = await generateTestUserWithAccount();

  // テスト用のカードデータを作成
  const [accountCardData] = await db
    .insert(userAccountCards)
    .values({
      userAccountId: testUserWithAccount.userAccount.id,
      cardNo: generateTestCardNo(),
      pinCode: "1234",
    })
    .returning();

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("ユーザーのカード情報を正常に取得できること", async () => {
    // checkCurrentUserのモック
    mockGetUserWithAccount(testUserWithAccount);

    const result = await getUserAccountCard();

    expect(result).toMatchObject({
      id: accountCardData.id,
      cardNo: accountCardData.cardNo,
    });
  });
});
