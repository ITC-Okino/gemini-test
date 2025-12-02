import { generateTestMiniApp } from "@/tests/generators/generate-test-mini-app";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import { generateTestUserWithSuper } from "@/tests/generators/generate-test-user-with-super";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { getMiniAppIdByClientIdAction } from "./get-mini-app-id-by-client-id-action";

describe("getMiniAppIdByClientIdAction", { sequential: true }, async () => {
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

  it("スーパーユーザーはclientIdからミニアプリのIDを正常に取得できる", async () => {
    // テスト用のミニアプリを作成
    const testMiniApp = await generateTestMiniApp({
      name: "テストミニアプリ",
    });

    mockCheckCurrentUser(testSuperUser);

    const result = await getMiniAppIdByClientIdAction({
      clientId: testMiniApp.clientId,
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data?.id).toBe(testMiniApp.id);
    }
  });

  it("自治体管理者はclientIdからミニアプリのIDを取得できない", async () => {
    // テスト用のミニアプリを作成
    const testMiniApp = await generateTestMiniApp();

    mockCheckCurrentUser(testProviderAdminUser);

    // 権限エラーが発生することを確認
    const result = await getMiniAppIdByClientIdAction({
      clientId: testMiniApp.clientId,
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.cause.title).toBe("ミニアプリIDの取得に失敗しました");
    }
  });

  it("存在しないclientIdを指定した場合はエラーが返される", async () => {
    mockCheckCurrentUser(testSuperUser);

    const result = await getMiniAppIdByClientIdAction({
      clientId: "non-existent-client-id",
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.cause.title).toBe("ミニアプリが見つかりませんでした");
      expect(result.cause.description).toBe(
        "指定されたクライアントIDに対応するミニアプリが存在しません。",
      );
    }
  });

  it("無効化されたミニアプリもclientIdから取得できる", async () => {
    // 無効化されたテスト用のミニアプリを作成
    const testMiniApp = await generateTestMiniApp({
      disabled: true,
    });

    mockCheckCurrentUser(testSuperUser);

    const result = await getMiniAppIdByClientIdAction({
      clientId: testMiniApp.clientId,
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data?.id).toBe(testMiniApp.id);
    }
  });
});
