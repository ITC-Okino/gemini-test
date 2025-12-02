import { getId } from "@/core/lib/utils/id";
import { db, pointCategories } from "@/db";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { asc, inArray, max } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { reorderPointCategoryAction } from "./reorder-point-category-action";

// テストデータのクリーンアップができていないため、スキップ
describe.skip("reorderPointCategoryAction", { sequential: true }, async () => {
  const testUserWithProviderAdmin = await generateTestUserWithProvider({
    role: "ADMIN",
  });

  const testUserWithAccount = await generateTestUserWithAccount();

  afterAll(() => {
    vi.clearAllMocks();
  });

  it("正常にポイントカテゴリの順序が更新される", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);
    // 現在の最大displayOrderを取得
    const [maxOrder] = await db
      .select({
        maxOrder: max(pointCategories.displayOrder),
      })
      .from(pointCategories);
    // テスト用のポイントカテゴリを3つ作成
    const testCategories = await db
      .insert(pointCategories)
      .values([
        {
          name: `テストカテゴリ1_${getId()}`,
          description: "テスト用のカテゴリ1です",
          displayOrder: (maxOrder.maxOrder ?? 0) + 1,
          fixed: false,
        },
        {
          name: `テストカテゴリ2_${getId()}`,
          description: "テスト用のカテゴリ2です",
          displayOrder: (maxOrder.maxOrder ?? 0) + 2,
          fixed: false,
        },
        {
          name: `テストカテゴリ3_${getId()}`,
          description: "テスト用のカテゴリ3です",
          displayOrder: (maxOrder.maxOrder ?? 0) + 3,
          fixed: false,
        },
      ])
      .returning();

    // 順序を逆にする
    const reversedIds = testCategories.map((c) => c.id).reverse();

    const result = await reorderPointCategoryAction({
      pointCategoryIds: reversedIds,
    });

    expect(result.ok).toBe(true);

    // データベースから順序を確認
    const updatedCategories = await db
      .select()
      .from(pointCategories)
      .where(inArray(pointCategories.id, reversedIds))
      .orderBy(asc(pointCategories.displayOrder));

    // 順序が正しく更新されているか確認
    expect(updatedCategories.map((c) => c.id)).toEqual(reversedIds);
    expect(updatedCategories.map((c) => c.displayOrder)).toEqual([0, 1, 2]);
  });

  it("存在しないカテゴリIDが含まれる場合はエラーを返す", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    const result = await reorderPointCategoryAction({
      pointCategoryIds: ["non-existent-id-1", "non-existent-id-2"],
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    }
  });

  it("カテゴリの件数が不一致の場合はエラーを返す", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    // テスト用のポイントカテゴリを作成
    const [testCategory] = await db
      .insert(pointCategories)
      .values({
        name: `テストカテゴリ_${getId()}`,
        description: "テスト用のカテゴリです",
        displayOrder: 0,
        fixed: false,
      })
      .returning();

    // DBには1件しかないのに2件のIDを送信
    const result = await reorderPointCategoryAction({
      pointCategoryIds: [testCategory.id, "dummy-id"],
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    }
  });

  it("管理者以外のユーザーは並び替えできない", async () => {
    await mockCheckCurrentUser(testUserWithAccount);

    const result = await reorderPointCategoryAction({
      pointCategoryIds: ["any-id"],
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    }
  });
});
