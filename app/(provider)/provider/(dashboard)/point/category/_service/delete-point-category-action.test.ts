import { getId } from "@/core/lib/utils/id";
import { db, pointCategories } from "@/db";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq, max } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { deletePointCategoryAction } from "./delete-point-category-action";

describe("deletePointCategoryAction", { sequential: true }, async () => {
  const testUserWithProviderAdmin = await generateTestUserWithProvider({
    role: "ADMIN",
  });

  const testUserWithAccount = await generateTestUserWithAccount();

  afterAll(() => {
    vi.clearAllMocks();
  });

  it("正常にポイントカテゴリが削除される", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    // 現在の最大displayOrderを取得
    const [maxOrder] = await db
      .select({
        maxOrder: max(pointCategories.displayOrder),
      })
      .from(pointCategories);

    // テスト用のポイントカテゴリを作成
    const [testCategory] = await db
      .insert(pointCategories)
      .values({
        name: `テストカテゴリ${getId()}`,
        description: "テスト用のカテゴリです",
        displayOrder: (maxOrder.maxOrder ?? 0) + 1,
        fixed: false,
      })
      .returning();

    const result = await deletePointCategoryAction({
      id: testCategory.id,
    });

    expect(result.ok).toBe(true);

    // データベースから削除されていることを確認
    const deletedCategory = await db
      .select()
      .from(pointCategories)
      .where(eq(pointCategories.id, testCategory.id))
      .limit(1);

    expect(deletedCategory.length).toBe(0);
  });

  it("固定カテゴリは削除できないこと", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    // 現在の最大displayOrderを取得
    const [maxOrder] = await db
      .select({
        maxOrder: max(pointCategories.displayOrder),
      })
      .from(pointCategories);

    // 固定カテゴリを作成
    const [fixedCategory] = await db
      .insert(pointCategories)
      .values({
        name: `固定カテゴリ${getId()}`,
        description: "固定カテゴリの説明",
        displayOrder: (maxOrder.maxOrder ?? 0) + 1,
        fixed: true,
      })
      .returning();

    const result = await deletePointCategoryAction({
      id: fixedCategory.id,
    });

    expect(result.ok).toBe(false);
    // データベースから削除されていないことを確認
    const [category] = await db
      .select()
      .from(pointCategories)
      .where(eq(pointCategories.id, fixedCategory.id))
      .limit(1);

    expect(category).toBeDefined();
  });

  it("存在しないカテゴリIDの場合はエラーを返すこと", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    const result = await deletePointCategoryAction({
      id: "non-existent-id",
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    }
  });

  it("管理者以外のユーザーは削除できないこと", async () => {
    await mockCheckCurrentUser(testUserWithAccount);

    const result = await deletePointCategoryAction({
      id: "any-id",
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    }
  });
});
