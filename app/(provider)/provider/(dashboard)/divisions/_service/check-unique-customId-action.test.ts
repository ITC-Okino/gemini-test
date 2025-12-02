import { db } from "@/db";
import { generateTestProviderDivision } from "@/tests/generators/generate-test-provider-division";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { checkUniqueCustomIdAction } from "./check-unique-customId-action";

describe("checkUniqueCustomIdAction", async () => {
  const testUser = await generateTestUserWithProvider({
    role: "MEMBER",
  });

  // テスト用の部門情報を作成
  const testDivision = await generateTestProviderDivision();

  afterAll(() => {
    vi.resetAllMocks();
  });

  it("既存のカスタムIDが存在しない場合はtrueを返す", async () => {
    mockCheckCurrentUser(testUser);

    const result = await checkUniqueCustomIdAction("non-existent-id");
    expect(result).toBe(true);
  });

  it("既存のカスタムIDが存在する場合はfalseを返す", async () => {
    mockCheckCurrentUser(testUser);

    const result = await checkUniqueCustomIdAction(testDivision.customId);
    expect(result).toBe(false);
  });

  it("想定外のエラーが発生した場合はエラーをスローする", async () => {
    mockCheckCurrentUser(testUser);

    // データベース接続を強制的に失敗させる
    vi.spyOn(db, "select").mockImplementationOnce(() => {
      throw new Error("Database error");
    });

    await expect(checkUniqueCustomIdAction("test-id")).rejects.toThrow();
  });
});
