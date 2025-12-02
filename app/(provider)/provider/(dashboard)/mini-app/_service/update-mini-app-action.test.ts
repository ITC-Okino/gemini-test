import { db, oauthApplications } from "@/db";
import { generateTestMiniApp } from "@/tests/generators/generate-test-mini-app";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import { generateTestUserWithSuper } from "@/tests/generators/generate-test-user-with-super";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { updateMiniAppAction } from "./update-mini-app-action";

describe("updateMiniAppAction", { sequential: true }, async () => {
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

  it("スーパーユーザーはミニアプリを正常に更新できる", async () => {
    // テスト用のミニアプリを作成
    const testMiniApp = await generateTestMiniApp({
      name: "テストミニアプリ",
      redirectURLs: "https://example.com/callback",
    });

    mockCheckCurrentUser(testSuperUser);

    const result = await updateMiniAppAction({
      data: {
        id: testMiniApp.id,
        name: "更新後のミニアプリ名",
        redirectURLs:
          "https://example.com/callback\nhttps://example.com/redirect",
        disabled: false,
      },
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data?.id).toBe(testMiniApp.id);
    }

    // データベースで更新されているか確認
    const updatedMiniApp = await db
      .select()
      .from(oauthApplications)
      .where(eq(oauthApplications.id, testMiniApp.id))
      .get();

    expect(updatedMiniApp).toBeDefined();
    expect(updatedMiniApp?.name).toBe("更新後のミニアプリ名");
    expect(updatedMiniApp?.redirectURLs).toBe(
      "https://example.com/callback,https://example.com/redirect",
    );
    expect(updatedMiniApp?.disabled).toBe(false);
  });

  it("スーパーユーザーはミニアプリを無効化できる", async () => {
    // テスト用のミニアプリを作成
    const testMiniApp = await generateTestMiniApp({
      name: "無効化テストミニアプリ",
      disabled: false,
    });

    mockCheckCurrentUser(testSuperUser);

    const result = await updateMiniAppAction({
      data: {
        id: testMiniApp.id,
        disabled: true,
      },
    });

    expect(result.ok).toBe(true);

    // データベースで無効化されているか確認
    const updatedMiniApp = await db
      .select()
      .from(oauthApplications)
      .where(eq(oauthApplications.id, testMiniApp.id))
      .get();

    expect(updatedMiniApp?.disabled).toBe(true);
  });

  it("自治体管理者はミニアプリを更新できない", async () => {
    // テスト用のミニアプリを作成
    const testMiniApp = await generateTestMiniApp();

    mockCheckCurrentUser(testProviderAdminUser);

    const result = await updateMiniAppAction({
      data: {
        id: testMiniApp.id,
        name: "更新試行",
      },
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("result.ok is true");
    }
    expect(result.cause.title).toBe("ミニアプリの更新に失敗しました");
  });

  it("リダイレクトURLの改行とトリムが正しく処理される", async () => {
    // テスト用のミニアプリを作成
    const testMiniApp = await generateTestMiniApp();

    mockCheckCurrentUser(testSuperUser);

    const result = await updateMiniAppAction({
      data: {
        id: testMiniApp.id,
        redirectURLs:
          "  https://example.com/callback  \n\nhttps://example.com/redirect\n  \nhttps://example.com/third  ",
      },
    });

    expect(result.ok).toBe(true);

    // データベースで更新されているか確認
    const updatedMiniApp = await db
      .select()
      .from(oauthApplications)
      .where(eq(oauthApplications.id, testMiniApp.id))
      .get();

    // 空行が除去され、トリムされ、カンマ区切りに変換されていることを確認
    expect(updatedMiniApp?.redirectURLs).toBe(
      "https://example.com/callback,https://example.com/redirect,https://example.com/third",
    );
  });

  it("不正なIDの場合はエラーが発生する", async () => {
    mockCheckCurrentUser(testSuperUser);

    const result = await updateMiniAppAction({
      data: {
        id: "", // 空文字
        name: "更新試行",
      },
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("result.ok is true");
    }
    expect(result.cause.title).toBe("ミニアプリの更新に失敗しました");
  });

  it("存在しないIDを指定した場合は更新されない", async () => {
    mockCheckCurrentUser(testSuperUser);

    const result = await updateMiniAppAction({
      data: {
        id: "non-existent-id",
        name: "更新試行",
      },
    });

    // updateは成功するが、実際には何も更新されない
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data).toBeUndefined();
    }
  });
});
