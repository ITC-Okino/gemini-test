import { errorMessages } from "@/core/lib/exceptions/error-message";
import { getId } from "@/core/lib/utils/id";
import { db, userAccountCards } from "@/db";
import { generateTestCardNo } from "@/tests/generators/generate-test-card-no";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { getUserAccountCardInfoAction } from "./get-user-account-card-info";

describe("getUserAccountCardInfoAction", async () => {
  const testUserWithProviderAdmin = await generateTestUserWithProvider({
    role: "MEMBER",
  });
  // テストアカウントユーザーの生成
  const testUserWithAccount = await generateTestUserWithAccount();

  // テスト用のカードデータを作成
  const [accountCardData] = await db
    .insert(userAccountCards)
    .values({
      userAccountId: testUserWithAccount.userAccount.id,
      cardNo: generateTestCardNo(),
      pinCode: "123456",
    })
    .returning({
      id: userAccountCards.id,
      cardNo: userAccountCards.cardNo,
      pinCode: userAccountCards.pinCode,
    });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("利用者アカウントのカード情報を正常に取得できること", async () => {
    // checkCurrentUserのモック
    mockCheckCurrentUser(testUserWithProviderAdmin);

    const result = await getUserAccountCardInfoAction({
      userAccountId: testUserWithAccount.userAccount.id,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }

    expect(result.data).toMatchObject({
      cardNo: accountCardData.cardNo,
      pinCode: accountCardData.pinCode,
    });
  });

  it("存在しない利用者アカウントIDの場合はエラーが発生すること", async () => {
    // checkCurrentUserのモック
    mockCheckCurrentUser(testUserWithProviderAdmin);
    const nonExistentUserAccountId = getId();

    const result = await getUserAccountCardInfoAction({
      userAccountId: nonExistentUserAccountId,
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("想定外の成功レスポンスが返されました");
    }

    expect(result.cause).toMatchObject({
      title: "カード情報が見つかりません",
      description: errorMessages.NotFoundError,
    });
  });
});
