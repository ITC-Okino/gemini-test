import { db, oauthApplications } from "@/db";
import { generateTestMiniApp } from "@/tests/generators/generate-test-mini-app";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import { generateTestUserWithSuper } from "@/tests/generators/generate-test-user-with-super";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { changeMiniAppStatusAction } from "./change-mini-app-status-action";

describe("changeMiniAppStatusAction", { sequential: true }, async () => {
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

  it("スーパーユーザーはミニアプリのステータスを無効化できる", async () => {
    // テスト用のミニアプリを作成（有効な状態）
    const testMiniApp = await generateTestMiniApp({
      disabled: false,
    });

    mockCheckCurrentUser(testSuperUser);

    const result = await changeMiniAppStatusAction({
      data: {
        id: testMiniApp.id,
        disabled: true,
      },
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data?.disabled).toBe(true);
    }

    // データベースで実際に更新されているか確認
    const updatedMiniApp = await db
      .select()
      .from(oauthApplications)
      .where(eq(oauthApplications.id, testMiniApp.id))
      .limit(1)
      .get();

    expect(updatedMiniApp?.disabled).toBe(true);
  });

  it("スーパーユーザーはミニアプリのステータスを有効化できる", async () => {
    // テスト用のミニアプリを作成（無効な状態）
    const testMiniApp = await generateTestMiniApp({
      disabled: true,
    });

    mockCheckCurrentUser(testSuperUser);

    const result = await changeMiniAppStatusAction({
      data: {
        id: testMiniApp.id,
        disabled: false,
      },
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data?.disabled).toBe(false);
    }

    // データベースで実際に更新されているか確認
    const updatedMiniApp = await db
      .select()
      .from(oauthApplications)
      .where(eq(oauthApplications.id, testMiniApp.id))
      .limit(1)
      .get();

    expect(updatedMiniApp?.disabled).toBe(false);
  });

  it("自治体管理者はミニアプリのステータスを変更できない", async () => {
    // テスト用のミニアプリを作成
    const testMiniApp = await generateTestMiniApp({
      disabled: false,
    });

    mockCheckCurrentUser(testProviderAdminUser);

    // 権限エラーが発生することを確認
    const result = await changeMiniAppStatusAction({
      data: {
        id: testMiniApp.id,
        disabled: true,
      },
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    }

    // データベースで更新されていないことを確認
    const unchangedMiniApp = await db
      .select()
      .from(oauthApplications)
      .where(eq(oauthApplications.id, testMiniApp.id))
      .limit(1)
      .get();

    expect(unchangedMiniApp?.disabled).toBe(false);
  });

  it("同じステータスに更新しても正常に動作する", async () => {
    // テスト用のミニアプリを作成（無効な状態）
    const testMiniApp = await generateTestMiniApp({
      disabled: true,
    });

    mockCheckCurrentUser(testSuperUser);

    const result = await changeMiniAppStatusAction({
      data: {
        id: testMiniApp.id,
        disabled: true, // 既に無効な状態なので変更なし
      },
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data?.disabled).toBe(true);
    }

    // データベースで変わらずに無効な状態であることを確認
    const unchangedMiniApp = await db
      .select()
      .from(oauthApplications)
      .where(eq(oauthApplications.id, testMiniApp.id))
      .limit(1)
      .get();

    expect(unchangedMiniApp?.disabled).toBe(true);
  });

  it("存在しないIDを指定した場合はエラーが返される", async () => {
    mockCheckCurrentUser(testSuperUser);

    const result = await changeMiniAppStatusAction({
      data: {
        id: "non-existent-id",
        disabled: true,
      },
    });

    // 更新対象がない場合は ok: false が返される
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.cause.title).toBe("ミニアプリが見つかりませんでした");
    }
  });
});
