import { getId } from "@/core/lib/utils/id";
import { db } from "@/db";
import { contentsProcessCategories } from "@/db/schema/contents";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { like, sql } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { reorderContentsProcessCategoryAction } from "./reorder-contents-process-category-action";

// テストデータのクリーンアップができていないため、スキップ
describe.skip(
  "reorderContentsProcessCategoryAction",
  { sequential: true },
  async () => {
    vi.mock("next/cache", () => ({
      revalidateTag: vi.fn(),
    }));

    const testCategories: { id: string }[] = [];

    let testUserWithProviderAdmin: Awaited<
      ReturnType<typeof generateTestUserWithProvider>
    >;
    let testUserWithAccount: Awaited<
      ReturnType<typeof generateTestUserWithAccount>
    >;

    beforeAll(async () => {
      testUserWithProviderAdmin = await generateTestUserWithProvider({
        role: "ADMIN",
      });
      testUserWithAccount = await generateTestUserWithAccount();

      // テスト用のカテゴリを3つ作成
      const categories = await db
        .insert(contentsProcessCategories)
        .values([
          {
            name: `手続き1_${getId()}`,
            displayOrder: 0,
            displayTarget: "ALL",
          },
          {
            name: `手続き2_${getId()}`,
            displayOrder: 1,
            displayTarget: "ALL",
          },
          {
            name: `手続き3_${getId()}`,
            displayOrder: 2,
            displayTarget: "ALL",
          },
        ])
        .returning();

      testCategories.push(...categories);
    });

    afterAll(async () => {
      vi.clearAllMocks();
      await db
        .delete(contentsProcessCategories)
        .where(like(contentsProcessCategories.name, "手続き%"));
    });

    it("正常に並び順が更新される", async () => {
      await mockCheckCurrentUser(testUserWithProviderAdmin);

      // 順序を逆転させる
      const reversedIds = testCategories.map((c) => c.id).reverse();

      const result = await reorderContentsProcessCategoryAction({
        categoryIds: reversedIds,
      });

      expect(result.ok).toBe(true);

      // 更新後のデータを取得して順序を確認
      const updatedCategories = await db
        .select()
        .from(contentsProcessCategories)
        .where(
          sql`${contentsProcessCategories.id} IN ${testCategories.map((c) => c.id)}`,
        );

      // displayOrderが正しく更新されているか確認
      for (let i = 0; i < reversedIds.length; i++) {
        const category = updatedCategories.find((c) => c.id === reversedIds[i]);
        expect(category?.displayOrder).toBe(i);
      }
    });

    it("ユーザーが自治体の管理者でない場合、エラーが発生する", async () => {
      await mockCheckCurrentUser(testUserWithAccount);

      const result = await reorderContentsProcessCategoryAction({
        categoryIds: testCategories.map((c) => c.id),
      });

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.cause.title).toBe("想定外のエラーが発生しました");
      }
    });

    it("存在しないカテゴリIDが含まれている場合、エラーが発生する", async () => {
      await mockCheckCurrentUser(testUserWithProviderAdmin);

      const result = await reorderContentsProcessCategoryAction({
        categoryIds: [...testCategories.map((c) => c.id), "non-existent-id"],
      });

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.cause.title).toBe("想定外のエラーが発生しました");
      }
    });

    it("カテゴリの件数が不一致の場合、エラーが発生する", async () => {
      await mockCheckCurrentUser(testUserWithProviderAdmin);

      const result = await reorderContentsProcessCategoryAction({
        categoryIds: [testCategories[0].id], // 1件のみを指定
      });

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.cause.title).toBe("想定外のエラーが発生しました");
      }
    });

    it("バリデーションエラーの場合、エラーが発生する", async () => {
      await mockCheckCurrentUser(testUserWithProviderAdmin);

      const result = await reorderContentsProcessCategoryAction({
        categoryIds: [""], // 空文字列は無効
      });

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.cause.title).toBe("想定外のエラーが発生しました");
      }
    });

    it("トランザクションが正しく機能する", async () => {
      await mockCheckCurrentUser(testUserWithProviderAdmin);

      // 現在の順序を保存
      const originalCategories = await db
        .select()
        .from(contentsProcessCategories)
        .where(
          sql`${contentsProcessCategories.id} IN ${testCategories.map((c) => c.id)}`,
        );

      // 無効なIDを含めて更新を試みる
      const result = await reorderContentsProcessCategoryAction({
        categoryIds: [...testCategories.map((c) => c.id), "invalid-id"],
      });

      expect(result.ok).toBe(false);

      // トランザクションがロールバックされ、順序が変更されていないことを確認
      const currentCategories = await db
        .select()
        .from(contentsProcessCategories)
        .where(
          sql`${contentsProcessCategories.id} IN ${testCategories.map((c) => c.id)}`,
        );

      expect(currentCategories).toEqual(originalCategories);
    });
  },
);
