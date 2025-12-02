import { DateTime } from "@/core/lib/date";
import { db } from "@/db";
import { userAccounts } from "@/db/schema";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import mockSendMail from "@/tests/mocks/mock-send-mail";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import mockCheckUserWithAccount from "../provider/mock/mock-check-user-with-account";
import { deleteUserAccountAction } from "./delete-user-account-action";

describe("deleteUserAccountAction", async () => {
  const testUserWithAccount = await generateTestUserWithAccount();

  afterAll(() => {
    // モックのリセット
    vi.resetAllMocks();
  });

  it("正常にユーザーアカウントの退会予約が設定される", async () => {
    mockSendMail();
    mockCheckUserWithAccount(testUserWithAccount);

    const result = await deleteUserAccountAction();

    expect(result.ok).toBe(true);

    // 30日後の日付が設定されていることを確認
    const [userAccount] = await db
      .select()
      .from(userAccounts)
      .where(eq(userAccounts.userId, testUserWithAccount.id));

    expect(userAccount.cancelScheduledDate).toBeDefined();
    const formattedExpectedDate = DateTime.now()
      .plus({ days: 30 })
      .toFormat("yyyy-MM-dd");
    expect(userAccount.cancelScheduledDate).toBe(formattedExpectedDate);
  });

  it("メールアドレスが設定されていない場合、エラーが返される", async () => {
    mockSendMail();
    mockCheckUserWithAccount({ ...testUserWithAccount, email: null! });

    const result = await deleteUserAccountAction();

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
    expect(result.cause).toBeDefined();
    expect(result.cause.title).toBe("想定外のエラーが発生しました");
  });

  it("データベースエラーの場合、エラーが返される", async () => {
    mockSendMail();
    mockCheckUserWithAccount(testUserWithAccount);
    vi.spyOn(db, "update").mockRejectedValue(new Error("Database error"));

    const result = await deleteUserAccountAction();

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
    expect(result.cause).toBeDefined();
    expect(result.cause.title).toBe("想定外のエラーが発生しました");
  });
});
