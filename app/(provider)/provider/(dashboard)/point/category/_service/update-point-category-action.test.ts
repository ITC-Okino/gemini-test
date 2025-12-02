import { getId } from "@/core/lib/utils/id";
import { db, pointCategories } from "@/db";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq, max } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { updatePointCategoryAction } from "./update-point-category-action";

describe("updatePointCategoryAction", { sequential: true }, async () => {
  const testUserWithProviderAdmin = await generateTestUserWithProvider({
    role: "ADMIN",
  });

  const testUserWithAccount = await generateTestUserWithAccount();

  afterAll(() => {
    vi.clearAllMocks();
  });

  it("正常にポイントカテゴリが更新される", async () => {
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

    const updateData = {
      id: testCategory.id,
      name: `更新後のカテゴリ名${getId()}`,
      description: "更新後の説明文",
    };

    const result = await updatePointCategoryAction({ data: updateData });

    expect(result.ok).toBe(true);

    // データベースの値が更新されているか確認
    const [updatedCategory] = await db
      .select()
      .from(pointCategories)
      .where(eq(pointCategories.id, testCategory.id))
      .limit(1);

    expect(updatedCategory).toBeDefined();
    expect(updatedCategory.name).toBe(updateData.name);
    expect(updatedCategory.description).toBe(updateData.description);
    // 更新されていない値が保持されていることを確認
    expect(updatedCategory.displayOrder).toBe(testCategory.displayOrder);
    expect(updatedCategory.fixed).toBe(testCategory.fixed);
  });

  it("固定カテゴリは更新できないこと", async () => {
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

    const updateData = {
      id: fixedCategory.id,
      name: "更新しようとした名前",
      description: "更新しようとした説明",
    };

    const result = await updatePointCategoryAction({ data: updateData });

    expect(result.ok).toBe(false);
    // データベースの値が更新されていないことを確認
    const [unchangedCategory] = await db
      .select()
      .from(pointCategories)
      .where(eq(pointCategories.id, fixedCategory.id))
      .limit(1);

    expect(unchangedCategory.name).toBe(fixedCategory.name);
    expect(unchangedCategory.description).toBe(fixedCategory.description);
  });

  it("存在しないカテゴリIDの場合はエラーを返すこと", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);
    const result = await updatePointCategoryAction({
      data: {
        id: "non-existent-id",
        name: `存在しない更新${getId()}`,
        description: "存在しない説明",
      },
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    }
  });

  it("管理者以外のユーザーは更新できないこと", async () => {
    await mockCheckCurrentUser(testUserWithAccount);

    const result = await updatePointCategoryAction({
      data: {
        id: "any-id",
        name: "一般ユーザーによる更新",
        description: "一般ユーザーによる説明",
      },
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    }
  });
});
