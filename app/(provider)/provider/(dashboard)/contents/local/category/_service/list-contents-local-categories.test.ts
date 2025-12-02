import { db } from "@/db";
import { contentsLocalCategories } from "@/db/schema/contents";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { listContentsLocalCategories } from "./list-contents-local-categories";

describe("listContentsLocalCategories", async () => {
  const testUserWithProviderAdmin = await generateTestUserWithProvider({
    role: "ADMIN",
  });
  const testUserWithAccount = await generateTestUserWithAccount();
  const testId = crypto.randomUUID();

  beforeAll(async () => {
    await db.insert(contentsLocalCategories).values([
      {
        name: `観光スポット_${testId}`,
        slug: `tourism-spot-${testId}`,
        displayOrder: 1,
        image: "https://placehold.jp/150x150.png",
        description: "観光スポットの説明文",
      },
      {
        name: `グルメ情報_${testId}`,
        slug: `gourmet-info-${testId}`,
        displayOrder: 2,
        image: "https://placehold.jp/150x150.png",
        description: "グルメ情報の説明文",
      },
      {
        name: `イベント情報_${testId}`,
        slug: `event-info-${testId}`,
        displayOrder: 3,
        image: "https://placehold.jp/150x150.png",
        description: "イベント情報の説明文",
      },
    ]);
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("地域情報カテゴリを正常に取得できること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    const result = await listContentsLocalCategories({});

    expect(result.length).toBeGreaterThanOrEqual(3);
    expect(result.find((c) => c.name.includes(testId))).toMatchObject({
      id: expect.any(String),
      name: expect.stringContaining(testId),
      displayOrder: expect.any(Number),
      createdAt: expect.any(Date),
    });
  });

  it("ユーザーが自治体の管理者でない場合、エラーがスローされること", async () => {
    await mockCheckCurrentUser(testUserWithAccount);

    await expect(listContentsLocalCategories({})).rejects.toThrow();
  });

  it("表示順序の昇順で取得できること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    const result = await listContentsLocalCategories({});
    const testResults = result.filter((c) => c.name.includes(testId));

    const displayOrders = testResults.map((category) => category.displayOrder);
    const sortedDisplayOrders = [...displayOrders].sort((a, b) => a - b);
    expect(displayOrders).toEqual(sortedDisplayOrders);
  });

  it("検索フィルターが正しく機能すること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    const result = await listContentsLocalCategories({
      filter: { search: `グルメ情報_${testId}` },
    });

    expect(result.length).toBe(1);
    expect(result[0].name).toBe(`グルメ情報_${testId}`);
  });

  it("該当する検索結果がない場合、空配列を返すこと", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    const result = await listContentsLocalCategories({
      filter: { search: "存在しない文字列" },
    });

    expect(result.length).toBe(0);
  });
});
