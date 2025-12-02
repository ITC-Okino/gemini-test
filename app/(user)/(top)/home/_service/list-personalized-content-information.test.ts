import { generateTestContentsInformationList } from "@/tests/generators/generate-test-contents-information";
import mockGetCurrentUser from "@/tests/mocks/mock-get-current-user";
import { describe, expect, it } from "vitest";
import {
  type ListPersonalizedContentsOptions,
  listPersonalizedContentInformation,
} from "./list-personalized-content-information";

describe("listPersonalizedContentInformation", () => {
  const defaultContentsCount = 3;
  const defaultQueryContentsOptions: ListPersonalizedContentsOptions = {
    cache: false,
  };

  it("コンテンツが取得できること", async () => {
    mockGetCurrentUser(null);

    // 全体表示のコンテンツを挿入
    await generateTestContentsInformationList(defaultContentsCount, (i) => ({
      displayTarget: "ALL",
      title: `全体表示コンテンツ${i}`,
    }));

    // コンテンツ一覧取得
    const contents = await listPersonalizedContentInformation(
      defaultQueryContentsOptions,
    );

    // 全体表示のコンテンツのみ取得できること
    expect(contents.length).toBeGreaterThanOrEqual(defaultContentsCount);
    expect(contents.every((content) => content.displayTarget === "ALL")).toBe(
      true,
    );
  });
});
