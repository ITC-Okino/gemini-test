import { NotFoundError } from "@/core/lib/exceptions";
import { db } from "@/db";
import { contentsLocalCategories } from "@/db/schema/contents";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { getContentsLocalCategory } from "./get-contents-local-category";

describe("getContentsLocalCategory", async () => {
  const testUserWithProviderAdmin = await generateTestUserWithProvider({
    role: "ADMIN",
  });
  const testUserWithAccount = await generateTestUserWithAccount();
  const testId = crypto.randomUUID();
  let categoryId: string;

  beforeAll(async () => {
    // テスト用のカテゴリを作成
    const [result] = await db
      .insert(contentsLocalCategories)
      .values({
        name: `観光スポット_${testId}`,
        slug: `tourism-spot-${testId}`,
        displayOrder: 1,
        image: "https://placehold.jp/150x150.png",
        description: "観光スポットの説明文",
      })
      .returning({ id: contentsLocalCategories.id });

    categoryId = result.id;
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("地域情報カテゴリを正常に取得できること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    const result = await getContentsLocalCategory({ id: categoryId });

    expect(result).toMatchObject({
      id: categoryId,
      name: expect.stringContaining("観光スポット"),
      slug: expect.stringContaining("tourism-spot"),
      image: "https://placehold.jp/150x150.png",
      description: "観光スポットの説明文",
    });
  });

  it("ユーザーが自治体の管理者でない場合、エラーがスローされること", async () => {
    await mockCheckCurrentUser(testUserWithAccount);

    await expect(
      getContentsLocalCategory({ id: categoryId }),
    ).rejects.toThrow();
  });

  it("存在しないIDの場合、NotFoundErrorがスローされること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);
    const nonExistentId = crypto.randomUUID();

    await expect(
      getContentsLocalCategory({ id: nonExistentId }),
    ).rejects.toThrow(NotFoundError);
  });
});
