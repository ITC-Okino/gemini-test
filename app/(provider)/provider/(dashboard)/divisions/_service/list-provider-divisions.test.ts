import { afterAll, describe, expect, it, vi } from "vitest";

import { generateTestProviderDivisions } from "@/tests/generators/generate-test-provider-division";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { listProviderDivisions } from "./list-provider-divisions";

describe("listProviderDivisions", async () => {
  // 自治体のメンバー
  const testUserWithProviderMember = await generateTestUserWithProvider({
    role: "MEMBER",
  });

  // 部門を作成
  const originalNamePrefix = `部門名${Math.floor(Math.random() * 900 + 100)}`; // 100-999のランダムな数字
  const testDivisions = await generateTestProviderDivisions({
    count: 2,
    name: (index) => `${originalNamePrefix}-${index}`,
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("自治体部門を正常に取得できること", async () => {
    await mockCheckCurrentUser(testUserWithProviderMember);

    const result = await listProviderDivisions();

    // 結果が配列で返却されること
    expect(result).toBeInstanceOf(Array);

    // 結果にtestDivisionsが含まれること
    expect(result).toEqual(
      expect.arrayContaining(
        testDivisions.map((division) => ({
          id: division.id,
          customId: division.customId,
          name: division.name,
          signature: division.signature,
        })),
      ),
    );
  });

  it("検索文字列が正しく適用されること", async () => {
    await mockCheckCurrentUser(testUserWithProviderMember);

    // 部門名の一部を検索文字列として指定
    const result = await listProviderDivisions({
      filter: { search: originalNamePrefix },
    });

    // 検索文字列が部門名に含まれるか、部門IDに含まれるかのいずれかであること
    expect(
      result.every(
        (division) =>
          division.name.includes(originalNamePrefix) ||
          division.customId.includes(originalNamePrefix),
      ),
    ).toBe(true);
  });

  it("ユーザーが自治体に所属していない場合、エラーがスローされること", async () => {
    // ユーザーを生成
    const testUserWithAccount = await generateTestUserWithAccount();

    // ユーザーをログイン
    await mockCheckCurrentUser(testUserWithAccount);

    // 自治体部門を取得
    await expect(listProviderDivisions()).rejects.toThrow();
  });
});
