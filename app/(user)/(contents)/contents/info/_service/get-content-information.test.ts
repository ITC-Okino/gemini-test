import { DateTime } from "@/core/lib/date";
import { NotFoundError } from "@/core/lib/exceptions";
import { generateTestContentsInformation } from "@/tests/generators/generate-test-contents-information";
import { afterAll, describe, expect, it, vi } from "vitest";
import { getContentInformation } from "./get-content-information";

describe("getContentInformation", async () => {
  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("正常なコンテンツ情報を取得できる", async () => {
    const content = await generateTestContentsInformation({
      status: "ACTIVE",
      displayStartAt: DateTime.now().minus({ days: 1 }).toJSDate(),
      displayEndAt: DateTime.now().plus({ days: 30 }).toJSDate(),
      linkUrl: null,
    });

    const result = await getContentInformation({
      slug: content.slug,
    });

    expect(result).toMatchObject({
      title: content.title,
      createdAt: content.createdAt,
    });
  });

  it("存在しない slug の場合は NotFoundError をスローする", async () => {
    await expect(
      getContentInformation({
        slug: "non-existent-slug",
      }),
    ).rejects.toThrow(NotFoundError);
  });

  it("非アクティブなコンテンツの場合は NotFoundError をスローする", async () => {
    const content = await generateTestContentsInformation({
      status: "INACTIVE",
    });

    await expect(
      getContentInformation({
        slug: content.slug,
      }),
    ).rejects.toThrow(NotFoundError);
  });

  it("linkUrl が設定されているコンテンツの場合は NotFoundError をスローする", async () => {
    const content = await generateTestContentsInformation({
      linkUrl: "https://example.com",
    });

    await expect(
      getContentInformation({
        slug: content.slug,
      }),
    ).rejects.toThrow(NotFoundError);
  });
});
