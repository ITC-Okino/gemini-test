import { getId } from "@/core/lib/utils/id";
import { db } from "@/db";
import { contentsLocalCategories } from "@/db/schema/contents";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import type { UpdateContentsLocalCategoryModelType } from "./models";
import updateContentsLocalCategoryAction from "./update-contents-local-category-action";

describe("updateContentsLocalCategoryAction", { sequential: true }, () => {
  vi.mock("next/cache", () => ({
    revalidateTag: vi.fn(),
    revalidatePath: vi.fn(),
  }));

  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常に地域情報カテゴリが更新される", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    // テスト用のカテゴリを作成
    const [testCategory] = await db
      .insert(contentsLocalCategories)
      .values({
        name: `テストカテゴリ${getId()}`,
        slug: `test-${getId()}`.slice(0, 32),
        image: "https://placehold.jp/150x150.png",
        description: "古い説明",
      })
      .returning();

    const updateData: UpdateContentsLocalCategoryModelType = {
      id: testCategory.id,
      name: `更新後のカテゴリ名${getId()}`,
      slug: `test-${getId()}`.slice(0, 32),
      image: "https://placehold.jp/new_150x150.png",
      description: "新しい説明",
    };

    const result = await updateContentsLocalCategoryAction({
      data: updateData,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
    expect(result.data).toBeDefined();
    expect(result.data?.id).toBe(testCategory.id);
    expect(result.data?.name).toBe(updateData.name);

    // データベースが正しく更新されたか確認
    const [updatedCategory] = await db
      .select()
      .from(contentsLocalCategories)
      .where(eq(contentsLocalCategories.id, testCategory.id))
      .limit(1);

    expect(updatedCategory).toBeDefined();
    expect(updatedCategory.name).toBe(updateData.name);
    expect(updatedCategory.slug).toBe(updateData.slug);
    expect(updatedCategory.image).toBe(updateData.image);
    expect(updatedCategory.description).toBe(updateData.description);
  });

  it("存在しないIDの場合はエラーが発生する", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    const result = await updateContentsLocalCategoryAction({
      data: {
        id: "non-existent-id",
        name: "テストカテゴリ",
        slug: "test-category",
        image: "test.jpg",
        description: "説明文",
      },
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("エラーが発生すべき");
    }
    expect(result.cause?.title).toBe("想定外のエラーが発生しました");
  });

  it("必須項目が不足している場合はエラーが発生する", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    const result = await updateContentsLocalCategoryAction({
      //@ts-ignore
      data: {
        id: "test-id",
        name: "テストカテゴリ",
      },
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("エラーが発生すべき");
    }
    expect(result.cause?.title).toBe("想定外のエラーが発生しました");
  });

  it("他のカテゴリと同じ名前に更新しようとするとエラーが発生する", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    // テスト用の既存カテゴリを作成
    const existingName = `テストカテゴリ${getId()}`;
    const [existingCategory] = await db
      .insert(contentsLocalCategories)
      .values({
        name: existingName,
        slug: `test-${getId()}`.slice(0, 32),
        image: "https://placehold.jp/150x150.png",
      })
      .returning();

    // 更新対象のカテゴリを作成
    const [targetCategory] = await db
      .insert(contentsLocalCategories)
      .values({
        name: `テストカテゴリ${getId()}`,
        slug: `test-${getId()}`.slice(0, 32),
        image: "https://placehold.jp/150x150.png",
      })
      .returning();

    const updateData: UpdateContentsLocalCategoryModelType = {
      id: targetCategory.id,
      name: existingName, // 既存のカテゴリと同じ名前
    };

    const result = await updateContentsLocalCategoryAction({
      data: updateData,
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("エラーが発生すべき");
    }
    expect(result.cause?.title).toBe("想定外のエラーが発生しました");

    // テストデータの削除
    await db
      .delete(contentsLocalCategories)
      .where(eq(contentsLocalCategories.id, existingCategory.id));
    await db
      .delete(contentsLocalCategories)
      .where(eq(contentsLocalCategories.id, targetCategory.id));
  });

  it("他のカテゴリと同じスラッグに更新しようとするとエラーが発生する", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    // テスト用の既存カテゴリを作成
    const existingSlug = `test-${getId()}`.slice(0, 32);
    const [existingCategory] = await db
      .insert(contentsLocalCategories)
      .values({
        name: `テストカテゴリ${getId()}`,
        slug: existingSlug,
        image: "https://placehold.jp/150x150.png",
      })
      .returning();

    // 更新対象のカテゴリを作成
    const [targetCategory] = await db
      .insert(contentsLocalCategories)
      .values({
        name: `テストカテゴリ${getId()}`,
        slug: `test-${getId()}`.slice(0, 32),
        image: "https://placehold.jp/150x150.png",
      })
      .returning();

    const updateData: UpdateContentsLocalCategoryModelType = {
      id: targetCategory.id,
      slug: existingSlug, // 既存のカテゴリと同じスラッグ
    };

    const result = await updateContentsLocalCategoryAction({
      data: updateData,
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("エラーが発生すべき");
    }
    expect(result.cause?.title).toBe("想定外のエラーが発生しました");

    // テストデータの削除
    await db
      .delete(contentsLocalCategories)
      .where(eq(contentsLocalCategories.id, existingCategory.id));
    await db
      .delete(contentsLocalCategories)
      .where(eq(contentsLocalCategories.id, targetCategory.id));
  });
});
