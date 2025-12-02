import { generateTestMiniApp } from "@/tests/generators/generate-test-mini-app";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import { generateTestUserWithSuper } from "@/tests/generators/generate-test-user-with-super";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { getMiniApp } from "./get-mini-app";

describe("getMiniApp", { sequential: true }, async () => {
  // スーパーユーザーを作成
  const testSuperUser = await generateTestUserWithSuper();

  // 自治体管理者ユーザーを作成（権限チェック用）
  const testProviderAdminUser = await generateTestUserWithProvider({
    role: "ADMIN",
  });

  afterAll(() => {
    // モックのリセット
    vi.resetAllMocks();
  });

  it("スーパーユーザーはミニアプリを正常に取得できる", async () => {
    // テスト用のミニアプリを作成
    const testMiniApp = await generateTestMiniApp({
      name: "テストミニアプリ",
      redirectURLs: "https://example.com/callback,https://example.com/redirect",
    });

    mockCheckCurrentUser(testSuperUser);

    const result = await getMiniApp({ miniAppId: testMiniApp.id });

    expect(result).toBeDefined();
    expect(result.id).toBe(testMiniApp.id);
    expect(result.name).toBe("テストミニアプリ");
    expect(result.clientId).toBe(testMiniApp.clientId);
    expect(result.clientSecret).toBe(testMiniApp.clientSecret);
    // リダイレクトURLがカンマ区切りから改行区切りに変換されることを確認
    expect(result.redirectURLs).toBe(
      "https://example.com/callback\nhttps://example.com/redirect",
    );
    expect(result.type).toBe(testMiniApp.type);
    expect(result.disabled).toBe(testMiniApp.disabled);
  });

  it("自治体管理者はミニアプリを取得できない", async () => {
    // テスト用のミニアプリを作成
    const testMiniApp = await generateTestMiniApp();

    mockCheckCurrentUser(testProviderAdminUser);

    // 権限エラーが発生することを確認
    await expect(getMiniApp({ miniAppId: testMiniApp.id })).rejects.toThrow();
  });

  it("存在しないIDを指定した場合は404エラーになる", async () => {
    mockCheckCurrentUser(testSuperUser);

    // notFound()がthrowされることを確認
    await expect(
      getMiniApp({ miniAppId: "non-existent-id" }),
    ).rejects.toThrow();
  });

  it("リダイレクトURLが正しく改行区切りに変換される", async () => {
    // テスト用のミニアプリを作成（複数のURLをカンマ区切りで保存）
    const testMiniApp = await generateTestMiniApp({
      redirectURLs:
        "https://example.com/callback,https://example.com/redirect,https://example.com/third",
    });

    mockCheckCurrentUser(testSuperUser);

    const result = await getMiniApp({ miniAppId: testMiniApp.id });

    // カンマ区切りから改行区切りに変換されることを確認
    expect(result.redirectURLs).toBe(
      "https://example.com/callback\nhttps://example.com/redirect\nhttps://example.com/third",
    );
  });

  it("無効化されたミニアプリも取得できる", async () => {
    // 無効化されたテスト用のミニアプリを作成
    const testMiniApp = await generateTestMiniApp({
      disabled: true,
    });

    mockCheckCurrentUser(testSuperUser);

    const result = await getMiniApp({ miniAppId: testMiniApp.id });

    expect(result).toBeDefined();
    expect(result.disabled).toBe(true);
  });
});
