import { getId } from "@/core/lib/utils/id";
import { db, pointCategories } from "@/db";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { createPointCategoryAction } from "./create-point-category-action";
import type { CreatePointCategoryModelType } from "./models";

describe("createPointCategoryAction", { sequential: true }, () => {
  afterAll(() => {
    // モックのリセット
    vi.resetAllMocks();
  });

  it("正常にポイントカテゴリが作成される", async () => {
    // テストユーザーの生成
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    const categoryName = `テストカテゴリ${getId()}`;

    const testData: CreatePointCategoryModelType = {
      name: categoryName,
      description: "テスト用のポイントカテゴリです",
    };

    const result = await createPointCategoryAction({
      data: testData,
      maxCategories: Number.POSITIVE_INFINITY,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
    expect(result.data).toBeDefined();
    expect(result.data?.id).toBeDefined();

    // データベースに正しく保存されたか確認
    const [savedCategory] = await db
      .select()
      .from(pointCategories)
      .where(eq(pointCategories.id, result.data!.id))
      .limit(1);

    expect(savedCategory).toBeDefined();
    expect(savedCategory.name).toBe(testData.name);
    expect(savedCategory.description).toBe(testData.description);
    expect(savedCategory.fixed).toBe(false);
  });
});
