import { generateTestContentsProcesses } from "@/tests/generators/generate-test-contents-process";
import { generateTestContentsProcessCategories } from "@/tests/generators/generate-test-contents-process-categories";
import mockGetCurrentUser from "@/tests/mocks/mock-get-current-user";
import { describe, expect, it } from "vitest";
import {
  type ListPersonalizedContentsOptions,
  listPersonalizedContentProcess,
} from "./list-personalized-content-process";

describe("listPersonalizedContentProcess", () => {
  const defaultContentsCount = 3;
  const defaultQueryContentsOptions: ListPersonalizedContentsOptions = {
    cache: false,
  };

  it("全体表示のコンテンツが取得できること", async () => {
    mockGetCurrentUser(null);

    // カテゴリを挿入
    await generateTestContentsProcessCategories(
      defaultContentsCount,
      () => ({}),
    );

    // 全体表示のコンテンツを挿入
    await generateTestContentsProcesses(defaultContentsCount, () => ({}));

    // コンテンツ一覧取得
    const contents = await listPersonalizedContentProcess(
      defaultQueryContentsOptions,
    );

    // 全体表示のコンテンツのみ取得できること
    expect(contents.categorized.length).toBeGreaterThanOrEqual(
      defaultContentsCount,
    );
  });
});
