import { generateTestContentsInformationList } from "@/tests/generators/generate-test-contents-information";
import mockGetCurrentUser from "@/tests/mocks/mock-get-current-user";
import { describe, expect, it } from "vitest";
import { listPersonalizedContentInformationAction } from "./list-personalized-content-information-action";

describe("listPersonalizedContentInformationAction", () => {
  const defaultContentsCount = 3;

  it("パーソナライズコンテンツ一覧が取得できること", async () => {
    mockGetCurrentUser(null);

    // 全体表示のコンテンツを挿入
    await generateTestContentsInformationList(defaultContentsCount, (i) => ({
      displayTarget: "ALL",
      title: `全体表示コンテンツ${i}`,
    }));

    // コンテンツ一覧取得
    const result = await listPersonalizedContentInformationAction({
      cache: false,
    });

    // 正常系のレスポンスが返ること
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    // 全体表示のコンテンツのみ取得できること
    expect(result.data.length).toBeGreaterThanOrEqual(defaultContentsCount);
    expect(
      result.data.every((content) => content.displayTarget === "ALL"),
    ).toBe(true);
  });
});
