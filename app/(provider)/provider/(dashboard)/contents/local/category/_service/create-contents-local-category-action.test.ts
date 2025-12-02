import { errorMessages } from "@/core/lib/exceptions/error-message";
import { getId } from "@/core/lib/utils/id";
import { db } from "@/db";
import { contentsLocalCategories } from "@/db/schema/contents";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import createContentsLocalCategoryAction from "./create-contents-local-category-action";
import type { CreateContentsLocalCategoryModelType } from "./models";

describe("createContentsLocalCategoryAction", { sequential: true }, () => {
  vi.mock("next/cache", () => ({
    revalidateTag: vi.fn(),
    revalidatePath: vi.fn(),
  }));

  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常に地域情報カテゴリが作成される", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    const testName = `テストカテゴリ${getId()}`;
    const testData: CreateContentsLocalCategoryModelType = {
      name: testName,
      slug: `test-${getId()}`.slice(0, 32),
      image: "https://placehold.jp/150x150.png",
      description: "テストカテゴリの説明です",
    };

    const result = await createContentsLocalCategoryAction({
      data: testData,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error(errorMessages.UnexpectedError);
    }
    expect(result.data).toBeDefined();
    expect(result.data?.id).toBeDefined();

    // データベースに正しく保存されたか確認
    const [savedCategory] = await db
      .select()
      .from(contentsLocalCategories)
      .where(eq(contentsLocalCategories.id, result.data!.id))
      .limit(1);

    expect(savedCategory).toBeDefined();
    expect(savedCategory.name).toBe(testData.name);
    expect(savedCategory.slug).toBe(testData.slug);
    expect(savedCategory.image).toBe(testData.image);
    expect(savedCategory.description).toBe(testData.description);

    // テストデータの削除
    await db
      .delete(contentsLocalCategories)
      .where(eq(contentsLocalCategories.id, result.data!.id));
  });

  it("必須項目が不足している場合はエラーが発生する", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    const result = await createContentsLocalCategoryAction({
      //@ts-ignore
      data: {
        name: "テストカテゴリ",
      },
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error(errorMessages.UnexpectedError);
    }
    expect(result.cause?.title).toBe(errorMessages.UnexpectedError);
  });

  it("自治体担当者より下位権限のユーザーが作成を試みるとエラーが発生する", async () => {
    const testMerchant = await generateTestMerchant();
    const testUser = await generateTestUserWithMerchant({
      merchantId: testMerchant.id,
    });
    mockCheckCurrentUser(testUser);

    const testData: CreateContentsLocalCategoryModelType = {
      name: `テストカテゴリ${getId()}`,
      slug: `test-${getId()}`.slice(0, 32),
      image: "test.jpg",
      description: "テストカテゴリの説明です",
    };

    const result = await createContentsLocalCategoryAction({
      data: testData,
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error(errorMessages.UnexpectedError);
    }
    expect(result.cause?.title).toBe(errorMessages.UnexpectedError);
  });

  it("既存のカテゴリと同じ名前の場合はエラーが発生する", async () => {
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

    const testData: CreateContentsLocalCategoryModelType = {
      name: existingName, // 既存のカテゴリと同じ名前
      slug: `test-${getId()}`.slice(0, 32),
      image: "https://placehold.jp/150x150.png",
    };

    const result = await createContentsLocalCategoryAction({
      data: testData,
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("エラーが発生すべき");
    }
    expect(result.cause?.title).toBe(errorMessages.UnexpectedError);

    // テストデータの削除
    await db
      .delete(contentsLocalCategories)
      .where(eq(contentsLocalCategories.id, existingCategory.id));
  });

  it("既存のカテゴリと同じスラッグの場合はエラーが発生する", async () => {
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

    const testData: CreateContentsLocalCategoryModelType = {
      name: `テストカテゴリ${getId()}`,
      slug: existingSlug, // 既存のカテゴリと同じスラッグ
      image: "https://placehold.jp/150x150.png",
    };

    const result = await createContentsLocalCategoryAction({
      data: testData,
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("エラーが発生すべき");
    }
    expect(result.cause?.title).toBe(errorMessages.UnexpectedError);

    // テストデータの削除
    await db
      .delete(contentsLocalCategories)
      .where(eq(contentsLocalCategories.id, existingCategory.id));
  });
});
