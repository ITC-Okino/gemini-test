import { getId } from "@/core/lib/utils/id";
import { contentsInformation, contentsInformationBody, db } from "@/db";
import { DisplayTargetEnum, YesNoUnsetEnum } from "@/db/schema/contents.enum";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { getInformation } from "./get-information";

describe("getInformation", { sequential: true }, () => {
  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常にお知らせが取得される", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    // テスト用のお知らせを作成
    const [testInformation] = await db
      .insert(contentsInformation)
      .values({
        title: `テストお知らせ${getId()}`,
        slug: `test-${getId()}`,
        displayTarget: DisplayTargetEnum.ALL,
        linkUrl: "https://example.com",
        searchCondition: "AND",
        married: true,
        hasChildren: false,
        memberAgeMin: 20,
        memberAgeMax: 30,
        childAgeMin: 3,
        childAgeMax: 6,
        residenceArea: "東京都,大阪府",
        interestedGenres: "スポーツ,音楽",
        priorityPeriod: 7,
      })
      .returning();

    // テスト用の本文を作成
    await db.insert(contentsInformationBody).values({
      informationId: testInformation.id,
      content: "テストコンテンツ",
    });

    const result = await getInformation(testInformation.id);

    expect(result).toBeDefined();
    expect(result.id).toBe(testInformation.id);
    expect(result.title).toBe(testInformation.title);
    expect(result.slug).toBe(testInformation.slug);
    expect(result.body?.content).toBe("テストコンテンツ");
    expect(result.linkUrl).toBe("https://example.com");
    expect(result.searchCondition).toBe("AND");
    expect(result.displayTarget.displayTarget).toBe(DisplayTargetEnum.ALL);
    expect(result.displayTarget.married).toBe(YesNoUnsetEnum.YES);
    expect(result.displayTarget.hasChildren).toBe(YesNoUnsetEnum.NO);
    expect(result.displayTarget.memberAge.memberAgeMin).toBe(20);
    expect(result.displayTarget.memberAge.memberAgeMax).toBe(30);
    expect(result.displayTarget.childAge.childAgeMin).toBe(3);
    expect(result.displayTarget.childAge.childAgeMax).toBe(6);
    expect(result.displayTarget.residenceArea).toBe("東京都,大阪府");
    expect(result.displayTarget.interestedGenres).toBe("スポーツ,音楽");
    expect(result.displayTarget.priorityPeriod).toBe(7);
    expect(result.publicUrl).toBe(
      `${process.env.NEXT_PUBLIC_APP_URL}/contents/info/${testInformation.slug}`,
    );
  });

  it("存在しないIDの場合はエラーが発生する", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    await expect(getInformation("non-existent-id")).rejects.toThrow(
      "お知らせが見つかりません",
    );
  });
});
