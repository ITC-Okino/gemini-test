import { getId } from "@/core/lib/utils/id";
import { ContentsStatusEnum } from "@/db/schema/contents.enum";
import { generateTestContentsLocalList } from "@/tests/generators/generate-test-contents-local";
import { generateTestContentsLocalCategory } from "@/tests/generators/generate-test-contents-local-categories";
import { describe, expect, it } from "vitest";
import { listRelatedContentLocal } from "./list-related-content-local";

describe("listRelatedContentLocal", { sequential: true }, () => {
  it("カテゴリに関連するコンテンツが正常に取得できること", async () => {
    // テスト用のカテゴリを作成
    const category = await generateTestContentsLocalCategory({
      name: getId(),
    });

    const locals = await generateTestContentsLocalList(3, () => ({
      categoryId: category.id,
    }));

    const result = await listRelatedContentLocal({
      categoryId: category.id,
    });

    expect(result.length).toBeGreaterThanOrEqual(locals.length);
    expect(
      result.every((content) =>
        locals.some((local) => local.id === content.id),
      ),
    ).toBe(true);
  });

  it("非アクティブなコンテンツは取得されないこと", async () => {
    // テスト用のカテゴリを作成
    const category = await generateTestContentsLocalCategory({
      name: getId(),
    });

    const locals = await generateTestContentsLocalList(3, () => ({
      categoryId: category.id,
      status: ContentsStatusEnum.INACTIVE,
    }));

    const result = await listRelatedContentLocal({
      categoryId: category.id,
    });

    expect(
      result.some((content) => locals.some((local) => local.id === content.id)),
    ).toBe(false);
  });
});
