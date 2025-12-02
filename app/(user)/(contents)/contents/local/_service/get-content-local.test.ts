import { DateTime } from "@/core/lib/date";
import { NotFoundError } from "@/core/lib/exceptions";
import { getId } from "@/core/lib/utils/id";
import { generateTestContentsLocal } from "@/tests/generators/generate-test-contents-local";
import { generateTestContentsLocalCategory } from "@/tests/generators/generate-test-contents-local-categories";
import { afterAll, describe, expect, it, vi } from "vitest";
import { getContentLocal } from "./get-content-local";

describe("getContentLocal", async () => {
  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("正常なローカルコンテンツを取得できる", async () => {
    const category = await generateTestContentsLocalCategory({
      name: getId(),
    });

    const content = await generateTestContentsLocal({
      status: "ACTIVE",
      displayStartAt: DateTime.now().minus({ days: 1 }).toJSDate(),
      displayEndAt: DateTime.now().plus({ days: 30 }).toJSDate(),
      linkUrl: null,
      categoryId: category.id,
    });

    const result = await getContentLocal({
      slug: content.slug,
    });

    expect(result).toMatchObject({
      title: content.title,
      imageUrl: content.imageUrl,
      createdAt: content.createdAt,
      displayStartAt: content.displayStartAt,
      displayEndAt: content.displayEndAt,
      categoryName: category.name,
    });
  });

  it("存在しない slug の場合は NotFoundError をスローする", async () => {
    await expect(
      getContentLocal({
        slug: "non-existent-slug",
      }),
    ).rejects.toThrow(NotFoundError);
  });

  it("非アクティブなコンテンツの場合は NotFoundError をスローする", async () => {
    const content = await generateTestContentsLocal({
      status: "INACTIVE",
    });

    await expect(
      getContentLocal({
        slug: content.slug,
      }),
    ).rejects.toThrow(NotFoundError);
  });

  it("linkUrl が設定されているコンテンツの場合は NotFoundError をスローする", async () => {
    const content = await generateTestContentsLocal({
      linkUrl: "https://example.com",
    });

    await expect(
      getContentLocal({
        slug: content.slug,
      }),
    ).rejects.toThrow(NotFoundError);
  });
});
