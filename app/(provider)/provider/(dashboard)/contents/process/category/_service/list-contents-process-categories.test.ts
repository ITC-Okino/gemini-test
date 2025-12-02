import { db } from "@/db";
import { contentsProcessCategories } from "@/db/schema/contents";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { listContentsProcessCategories } from "./list-contents-process-categories";

describe("listContentsProcessCategories", async () => {
  const testUserWithProviderAdmin = await generateTestUserWithProvider({
    role: "ADMIN",
  });
  const testUserWithAccount = await generateTestUserWithAccount();
  const testId = crypto.randomUUID();

  beforeAll(async () => {
    await db.insert(contentsProcessCategories).values([
      {
        name: `よく利用される手続き_${testId}`,
        displayOrder: 1,
        displayTarget: "ALL",
      },
      {
        name: `子育て支援_${testId}`,
        displayOrder: 2,
        displayTarget: "CONDITIONAL",
        hasChildren: true,
        childAgeMin: 0,
        childAgeMax: 12,
      },
      {
        name: `高齢者向けサービス_${testId}`,
        displayOrder: 3,
        displayTarget: "CONDITIONAL",
        memberAgeMin: 65,
      },
    ]);
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("手続きカテゴリを正常に取得できること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    const result = await listContentsProcessCategories({});

    expect(result.length).toBeGreaterThanOrEqual(3);
    expect(result.find((c) => c.name.includes(testId))).toMatchObject({
      id: expect.any(String),
      name: expect.stringContaining(testId),
      displayOrder: expect.any(Number),
    });
  });

  it("ユーザーが自治体の管理者でない場合、エラーがスローされること", async () => {
    await mockCheckCurrentUser(testUserWithAccount);

    await expect(listContentsProcessCategories({})).rejects.toThrow();
  });

  it("表示順序の昇順で取得できること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    const result = await listContentsProcessCategories({});
    const testResults = result.filter((c) => c.name.includes(testId));

    const displayOrders = testResults.map((category) => category.displayOrder);
    const sortedDisplayOrders = [...displayOrders].sort((a, b) => a - b);
    expect(displayOrders).toEqual(sortedDisplayOrders);
  });

  it("検索フィルターが正しく機能すること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    const result = await listContentsProcessCategories({
      filter: { search: `子育て支援_${testId}` },
    });

    expect(result.length).toBe(1);
    expect(result[0].name).toBe(`子育て支援_${testId}`);
  });

  it("該当する検索結果がない場合、空配列を返すこと", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    const result = await listContentsProcessCategories({
      filter: { search: "存在しない文字列" },
    });

    expect(result.length).toBe(0);
  });
});
