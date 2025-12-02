import { getId } from "@/core/lib/utils/id";
import { generateTestContentsLocalList } from "@/tests/generators/generate-test-contents-local";
import { generateTestContentsLocalCategory } from "@/tests/generators/generate-test-contents-local-categories";
import mockGetCurrentUser from "@/tests/mocks/mock-get-current-user";
import { describe, expect, it } from "vitest";
import {
  type ListPersonalizedContentsOptions,
  listPersonalizedContentLocal,
} from "./list-personalized-content-local";

describe("listPersonalizedContentLocal", () => {
  const defaultContentsCount = 3;
  const defaultQueryContentsOptions: ListPersonalizedContentsOptions = {
    cache: false,
  };

  it("コンテンツが取得できること", async () => {
    mockGetCurrentUser(null);

    // カテゴリを作成
    const category = await generateTestContentsLocalCategory({
      name: getId(),
    });

    // 全体表示のコンテンツを挿入
    await generateTestContentsLocalList(defaultContentsCount, (i) => ({
      title: `全体表示コンテンツ${i}`,
      categoryId: category.id,
    }));

    // コンテンツ一覧取得
    const contents = await listPersonalizedContentLocal(
      defaultQueryContentsOptions,
    );

    // 全体表示のコンテンツのみ取得できること
    expect(contents.categorized.length).toBeGreaterThanOrEqual(1);
  });
});
