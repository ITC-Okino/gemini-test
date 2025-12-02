import { getId } from "@/core/lib/utils/id";
import { db, pointCategories } from "@/db";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { max } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { getPointCategory } from "./get-point-category";

describe("getPointCategory", async () => {
  const testUserWithProviderAdmin = await generateTestUserWithProvider({
    role: "ADMIN",
  });

  const testUserWithAccount = await generateTestUserWithAccount();

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("存在するポイントカテゴリを正常に取得できること", async () => {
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

    const result = await getPointCategory({
      pointCategoryId: testCategory.id,
    });

    expect(result).toMatchObject({
      id: testCategory.id,
      name: testCategory.name,
      fixed: testCategory.fixed,
      displayOrder: testCategory.displayOrder,
      description: testCategory.description,
      createdAt: expect.any(Date),
    });
  });

  it("存在しないポイントカテゴリIDの場合、エラーがスローされること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    await expect(
      getPointCategory({
        pointCategoryId: "non-existent-id",
      }),
    ).rejects.toThrow("Point category not found");
  });

  it("ユーザーが自治体の管理者でない場合、エラーがスローされること", async () => {
    await mockCheckCurrentUser(testUserWithAccount);

    await expect(
      getPointCategory({
        pointCategoryId: "any-id",
      }),
    ).rejects.toThrow();
  });
});
