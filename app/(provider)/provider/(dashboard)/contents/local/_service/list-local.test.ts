import { getId } from "@/core/lib/utils/id";
import { db } from "@/db";
import { contentsLocal, contentsLocalCategories } from "@/db/schema/contents";
import { ContentsStatusEnum } from "@/db/schema/contents.enum";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { listLocal } from "./list-local";

describe("listLocal", { sequential: true }, () => {
  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常に地域情報一覧が取得される", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    // テスト用の地域情報を作成
    const testTitle = `テスト地域情報${getId()}`;
    const [testLocal] = await db
      .insert(contentsLocal)
      .values({
        title: testTitle,
        description: "テスト説明",
        slug: `test-${getId()}`,
        imageUrl: "https://example.com/image.jpg",
        displayTarget: "ALL",
        displayStartAt: new Date("2024-01-01T09:00:00"),
        status: ContentsStatusEnum.ACTIVE,
      })
      .returning();

    const result = await listLocal();

    expect(result.count).toBeGreaterThan(0);
    expect(result.local.some((local) => local.id === testLocal.id)).toBe(true);
  });

  it("検索条件で正しくフィルタリングされる", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    const [testCategory] = await db
      .insert(contentsLocalCategories)
      .values({
        name: `テストカテゴリ${getId()}`,
        slug: `test-category-${getId()}`,
        image: "https://example.com/image.jpg",
      })
      .returning({
        id: contentsLocalCategories.id,
      });

    // テスト用の地域情報を作成
    const testTitle = `検索用地域情報${getId()}`;
    await db
      .insert(contentsLocal)
      .values({
        title: testTitle,
        description: "テスト説明",
        slug: `test-${getId()}`,
        imageUrl: "https://example.com/image.jpg",
        displayTarget: "CONDITIONAL",
        status: ContentsStatusEnum.INACTIVE,
        categoryId: testCategory.id,
      })
      .returning();

    // タイトルで検索
    const searchResult = await listLocal({
      filter: {
        search: "検索用",
      },
    });

    expect(searchResult.local.some((local) => local.title === testTitle)).toBe(
      true,
    );

    // 表示範囲で検索
    const displayTargetResult = await listLocal({
      filter: {
        displayTarget: ["CONDITIONAL"],
      },
    });

    expect(
      displayTargetResult.local.some((local) => local.title === testTitle),
    ).toBe(true);

    // ステータスで検索
    const statusResult = await listLocal({
      filter: {
        active: true,
      },
    });

    expect(statusResult.local.some((local) => local.title === testTitle)).toBe(
      false,
    );

    // カテゴリで検索
    const categoryResult = await listLocal({
      filter: {
        categoryIds: [testCategory.id],
      },
    });

    expect(
      categoryResult.local.some((local) => local.title === testTitle),
    ).toBe(true);
  });
});
