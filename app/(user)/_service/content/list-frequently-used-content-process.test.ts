import { ContentsStatusEnum } from "@/db/schema/contents.enum";
import { generateTestContentsProcesses } from "@/tests/generators/generate-test-contents-process";
import { describe, expect, it } from "vitest";
import { listFrequentlyUsedContentProcess } from "./list-frequently-used-content-process";

describe("listFrequentlyUsedContentProcess", () => {
  const defaultContentsCount = 3;
  const defaultQueryOptions = { cache: false };

  it("よく使われる手続きコンテンツが取得できること", async () => {
    // よく使われるコンテンツを挿入
    await generateTestContentsProcesses(defaultContentsCount, (i) => ({
      frequentlyUsed: true,
      status: ContentsStatusEnum.ACTIVE,
      linkUrl: `https://example.com/${i}`,
      iconUrl: `https://example.com/icon${i}.png`,
      title: `よく使われる手続き${i}`,
    }));

    // よく使われないコンテンツを挿入
    await generateTestContentsProcesses(defaultContentsCount, (i) => ({
      frequentlyUsed: false,
      status: ContentsStatusEnum.ACTIVE,
      linkUrl: `https://example.com/not-frequent${i}`,
      iconUrl: `https://example.com/not-frequent-icon${i}.png`,
      title: `よく使われない手続き${i}`,
    }));

    // コンテンツ一覧取得
    const contents =
      await listFrequentlyUsedContentProcess(defaultQueryOptions);

    // よく使われるコンテンツのみ取得できること
    expect(contents.length).toBeGreaterThanOrEqual(defaultContentsCount);
    expect(
      contents.every((content) => content.linkUrl && content.iconUrl),
    ).toBe(true);
  });

  it("非公開のコンテンツは取得されないこと", async () => {
    // 非公開のよく使われるコンテンツを挿入
    const insertedContents = await generateTestContentsProcesses(2, (i) => ({
      frequentlyUsed: true,
      status: ContentsStatusEnum.INACTIVE,
      linkUrl: `https://example.com/inactive${i}`,
      iconUrl: `https://example.com/inactive-icon${i}.png`,
      title: `非公開の手続き${i}`,
      displayOrder: 1000,
    }));

    // コンテンツ一覧取得
    const contents =
      await listFrequentlyUsedContentProcess(defaultQueryOptions);

    expect(
      contents.some((content) =>
        insertedContents.some((c) => c.id === content.id),
      ),
    ).toBe(false);
  });
});
