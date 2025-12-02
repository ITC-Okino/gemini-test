import { getId } from "@/core/lib/utils/id";
import { contentsLocal, contentsLocalBody, db } from "@/db";
import { DisplayTargetEnum, YesNoUnsetEnum } from "@/db/schema/contents.enum";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { getLocal } from "./get-local";

describe("getLocal", { sequential: true }, () => {
  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常に地域情報が取得される", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    // テスト用の地域情報を作成
    const [testLocal] = await db
      .insert(contentsLocal)
      .values({
        title: `テスト地域情報${getId()}`,
        description: "テスト説明",
        slug: `test-${getId()}`,
        imageUrl: "https://example.com/image.jpg",
        displayTarget: DisplayTargetEnum.ALL,
        married: true,
        hasChildren: false,
        memberAgeMin: 20,
        memberAgeMax: 30,
        childAgeMin: 3,
        childAgeMax: 6,
        residenceArea: "東京都,大阪府",
        interestedGenres: "スポーツ,音楽",
      })
      .returning();

    // テスト用の本文を作成
    await db.insert(contentsLocalBody).values({
      localId: testLocal.id,
      content: "テストコンテンツ",
    });

    const result = await getLocal(testLocal.id);

    expect(result).toBeDefined();
    expect(result.id).toBe(testLocal.id);
    expect(result.title).toBe(testLocal.title);
    expect(result.slug).toBe(testLocal.slug);
    expect(result.body?.content).toBe("テストコンテンツ");
    expect(result.displayTarget.displayTarget).toBe(DisplayTargetEnum.ALL);
    expect(result.displayTarget.married).toBe(YesNoUnsetEnum.YES);
    expect(result.displayTarget.hasChildren).toBe(YesNoUnsetEnum.NO);
    expect(result.displayTarget.memberAge.memberAgeMin).toBe(20);
    expect(result.displayTarget.memberAge.memberAgeMax).toBe(30);
    expect(result.displayTarget.childAge.childAgeMin).toBe(3);
    expect(result.displayTarget.childAge.childAgeMax).toBe(6);
    expect(result.displayTarget.residenceArea).toBe("東京都,大阪府");
    expect(result.displayTarget.interestedGenres).toBe("スポーツ,音楽");
    expect(result.publicUrl).toBe(
      `${process.env.NEXT_PUBLIC_APP_URL}/contents/local/${testLocal.slug}`,
    );
  });

  it("存在しないIDの場合はエラーが発生する", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    await expect(getLocal("non-existent-id")).rejects.toThrow(
      "地域情報が見つかりません",
    );
  });
});
