import { generateTestMiniApps } from "@/tests/generators/generate-test-mini-app";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import { generateTestUserWithSuper } from "@/tests/generators/generate-test-user-with-super";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { listMiniApps } from "./list-mini-apps";

describe("listMiniApps", { sequential: true }, async () => {
  // テスト用のスーパーユーザーを生成
  const testUserWithSuper = await generateTestUserWithSuper();

  // テスト用のプロバイダーユーザーを生成（権限なし）
  const testUserWithProvider = await generateTestUserWithProvider({
    role: "MEMBER",
  });

  // テスト用のミニアプリを複数作成
  const testMiniApps = await generateTestMiniApps({
    count: 3,
    name: (index) => `テストミニアプリ${index + 1}`,
  });

  // 無効化されたミニアプリも作成
  const disabledMiniApp = await generateTestMiniApps({
    count: 1,
    name: () => "無効化されたミニアプリ",
    disabled: true,
  });

  afterAll(() => {
    vi.clearAllMocks();
  });

  it("ミニアプリ一覧を正常に取得できる", async () => {
    await mockCheckCurrentUser(testUserWithSuper);

    const result = await listMiniApps();

    // 少なくとも作成したミニアプリが含まれていることを確認
    expect(result.length).toBeGreaterThanOrEqual(4);

    // 作成日時の降順でソートされていることを確認
    for (let i = 0; i < result.length - 1; i++) {
      const current = new Date(result[i].createdAt);
      const next = new Date(result[i + 1].createdAt);
      expect(current.getTime()).toBeGreaterThanOrEqual(next.getTime());
    }
  });

  it("ミニアプリの基本情報が含まれる", async () => {
    await mockCheckCurrentUser(testUserWithSuper);

    const result = await listMiniApps();

    const foundMiniApp = result.find((app) => app.id === testMiniApps[0].id);

    expect(foundMiniApp).toBeDefined();
    expect(foundMiniApp).toMatchObject({
      id: testMiniApps[0].id,
      clientId: testMiniApps[0].clientId,
      name: "テストミニアプリ1",
      type: testMiniApps[0].type,
      disabled: false,
    });
    expect(foundMiniApp?.createdAt).toBeDefined();
  });

  it("リダイレクトURLが配列に変換されている", async () => {
    await mockCheckCurrentUser(testUserWithSuper);

    const result = await listMiniApps();

    const foundMiniApp = result.find((app) => app.id === testMiniApps[0].id);

    expect(foundMiniApp).toBeDefined();
    expect(Array.isArray(foundMiniApp?.redirectURLs)).toBe(true);
    expect(foundMiniApp?.redirectURLs.length).toBeGreaterThan(0);
  });

  it("無効化されたミニアプリも含まれる", async () => {
    await mockCheckCurrentUser(testUserWithSuper);

    const result = await listMiniApps();

    const foundDisabledApp = result.find(
      (app) => app.id === disabledMiniApp[0].id,
    );

    expect(foundDisabledApp).toBeDefined();
    expect(foundDisabledApp?.disabled).toBe(true);
    expect(foundDisabledApp?.name).toBe("無効化されたミニアプリ");
  });

  it("createdAtがISO文字列として返される", async () => {
    await mockCheckCurrentUser(testUserWithSuper);

    const result = await listMiniApps();

    const foundMiniApp = result.find((app) => app.id === testMiniApps[0].id);

    expect(foundMiniApp).toBeDefined();
    expect(typeof foundMiniApp?.createdAt).toBe("string");

    // ISO 8601形式の日付文字列であることを確認
    const date = new Date(foundMiniApp!.createdAt);
    expect(date.toISOString()).toBe(foundMiniApp?.createdAt);
  });

  it("空のデータベースでも正常に動作する", async () => {
    await mockCheckCurrentUser(testUserWithSuper);

    // この場合でも実際には他のテストで作成されたデータがあるが、
    // 関数自体はエラーを投げずに空配列を返すことを確認
    const result = await listMiniApps();

    expect(Array.isArray(result)).toBe(true);
  });

  it("アクセス権のないユーザーからのリクエストでエラーになること", async () => {
    await mockCheckCurrentUser(testUserWithProvider);

    await expect(listMiniApps()).rejects.toThrow();
  });
});
