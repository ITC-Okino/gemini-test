import { getId } from "@/core/lib/utils/id";
import { generateTestContentsLocalCategory } from "@/tests/generators/generate-test-contents-local-categories";
import { describe, expect, it } from "vitest";
import { getContentLocalCategory } from "./get-content-local-category";

describe("getContentLocalCategory", async () => {
  it("地域情報カテゴリを正常に取得できること", async () => {
    const category = await generateTestContentsLocalCategory({
      name: getId(),
      description: getId(),
    });

    const result = await getContentLocalCategory({
      slug: category.slug,
    });

    expect(result).toMatchObject({
      name: expect.stringContaining(category.name),
      description: expect.stringContaining(category.description ?? ""),
    });
  });

  it("存在しないスラグの場合、エラーがスローされること", async () => {
    const nonExistentSlug = getId();

    await expect(
      getContentLocalCategory({
        slug: nonExistentSlug,
      }),
    ).rejects.toThrow("カテゴリが見つかりません。");
  });
});
