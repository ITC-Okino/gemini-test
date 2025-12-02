import { generateTestMiniApp } from "@/tests/generators/generate-test-mini-app";
import { afterAll, describe, expect, it, vi } from "vitest";
import { getOAuthApplication } from "./check-oauth-application";

describe("getOAuthApplication", async () => {
  afterAll(() => {
    vi.clearAllMocks();
  });

  it("有効なOAuthアプリケーションが存在する場合、disabledがfalseのオブジェクトを返す", async () => {
    // テスト用のミニアプリを作成（有効な状態）
    const testMiniApp = await generateTestMiniApp({
      disabled: false,
    });

    const result = await getOAuthApplication(testMiniApp.clientId);

    expect(result).not.toBeNull();
    if (result) {
      expect(result.disabled).toBe(false);
    }
  });

  it("無効なOAuthアプリケーションが存在する場合、disabledがtrueのオブジェクトを返す", async () => {
    // テスト用のミニアプリを作成（無効な状態）
    const testMiniApp = await generateTestMiniApp({
      disabled: true,
    });

    const result = await getOAuthApplication(testMiniApp.clientId);

    expect(result).not.toBeNull();
    if (result) {
      expect(result.disabled).toBe(true);
    }
  });

  it("存在しないクライアントIDの場合、nullを返す", async () => {
    const result = await getOAuthApplication("non-existent-client-id");

    expect(result).toBeNull();
  });
});
