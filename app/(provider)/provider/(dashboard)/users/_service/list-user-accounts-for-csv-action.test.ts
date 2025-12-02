import { ActiveStatusEnum } from "@/db/enum";
import {
  type TestUserWithAccount,
  generateTestUserWithAccount,
} from "@/tests/generators/generate-test-user-with-account";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { listUserAccountsForCsvAction } from "./list-user-accounts-for-csv-action";

describe("listUserAccountsForCsvAction", async () => {
  const testUserWithProviderMember = await generateTestUserWithProvider({
    role: "MEMBER",
  });

  const testUserWithAccount = await generateTestUserWithAccount();

  // ソート順検証用に複数のテストユーザーアカウントを作成
  // 時間差を付けて作成することで、createdAtの順序を確実にする
  const testUserAccounts: TestUserWithAccount[] = [];
  for (let i = 0; i < 3; i++) {
    // 少し時間を空けて作成
    if (i > 0) {
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
    const user = await generateTestUserWithAccount({
      seed: `sort-test-${i}`,
    });
    testUserAccounts.push(user);
  }

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("CSV出力用のユーザーアカウントデータを正常に取得できること", async () => {
    mockCheckCurrentUser(testUserWithProviderMember);

    // ユーザーアカウントデータを取得
    const result = await listUserAccountsForCsvAction();

    // 基本的な成功レスポンスの確認
    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }

    expect(Array.isArray(result.data)).toBe(true);
    expect(result.data.length).toBeGreaterThanOrEqual(1);

    // アクティブステータスのデータのみが含まれることを確認
    expect(
      result.data.every(
        (userAccount) => userAccount.status === ActiveStatusEnum.ACTIVE,
      ),
    ).toBe(true);

    // データの構造を確認
    const firstUserAccount = result.data[0];
    expect(firstUserAccount).toHaveProperty("id");
    expect(firstUserAccount).toHaveProperty("name");
    expect(firstUserAccount).toHaveProperty("kana");
    expect(firstUserAccount).toHaveProperty("tel");
    expect(firstUserAccount).toHaveProperty("zip");
    expect(firstUserAccount).toHaveProperty("prefecture");
    expect(firstUserAccount).toHaveProperty("city");
    expect(firstUserAccount).toHaveProperty("address1");
    expect(firstUserAccount).toHaveProperty("status");
    expect(firstUserAccount).toHaveProperty("user");
    expect(firstUserAccount.user).toHaveProperty("email");

    // データ型の確認
    expect(typeof firstUserAccount.id).toBe("string");
    expect(typeof firstUserAccount.name).toBe("string");
    expect(typeof firstUserAccount.status).toBe("string");
    expect(typeof firstUserAccount.user.email).toBe("string");

    // ソート順の確認（作成日時の降順）
    // テストで作成したユーザーアカウントのIDを取得（作成順）
    const testUserAccountIds = testUserAccounts.map(
      (user) => user.userAccount.id,
    );

    // 結果からテスト用のユーザーアカウントのみを抽出
    const testResults = result.data.filter((account) =>
      testUserAccountIds.includes(account.id),
    );

    // テストデータが複数含まれている場合のみソート順を検証
    if (testResults.length >= 2) {
      // 作成順とは逆順（降順）になっているかを確認
      const resultOrderIds = testResults.map((account) => account.id);
      const expectedOrderIds = [...testUserAccountIds].reverse();

      // 最初の2つのデータで順序を確認
      const firstExpectedId = expectedOrderIds[0];
      const secondExpectedId = expectedOrderIds[1];
      const firstActualIndex = resultOrderIds.indexOf(firstExpectedId);
      const secondActualIndex = resultOrderIds.indexOf(secondExpectedId);

      // より新しいデータ（後から作成）がより前の位置にあることを確認
      expect(firstActualIndex).toBeLessThan(secondActualIndex);
    }
  });

  it("ユーザーが自治体に所属していない場合、エラーが返されること", async () => {
    mockCheckCurrentUser(testUserWithAccount);

    const result = await listUserAccountsForCsvAction();

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("想定外の成功レスポンスが返されました");
    }

    expect(result.cause).toBeDefined();
    expect(result.cause.title).toBe(
      "ユーザーアカウントデータの取得に失敗しました",
    );
  });
});
