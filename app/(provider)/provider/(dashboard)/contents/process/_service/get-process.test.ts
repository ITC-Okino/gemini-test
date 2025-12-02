import { getId } from "@/core/lib/utils/id";
import { contentsProcess, db } from "@/db";
import { DisplayTargetEnum, YesNoUnsetEnum } from "@/db/schema/contents.enum";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { getProcess } from "./get-process";

describe("getProcess", { sequential: true }, () => {
  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常に手続き情報が取得される", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    // テスト用の手続き情報を作成
    const [testProcess] = await db
      .insert(contentsProcess)
      .values({
        title: `テスト手続き情報${getId()}`,
        iconUrl: "https://example.com/icon.jpg",
        displayTarget: DisplayTargetEnum.ALL,
        married: true,
        hasChildren: false,
        memberAgeMin: 20,
        memberAgeMax: 30,
        childAgeMin: 3,
        childAgeMax: 6,
        residenceArea: "東京都,大阪府",
        interestedGenres: "スポーツ,音楽",
        frequentlyUsed: false,
        displayOrder: 0,
      })
      .returning();

    const result = await getProcess(testProcess.id);

    expect(result).toBeDefined();
    expect(result.id).toBe(testProcess.id);
    expect(result.title).toBe(testProcess.title);
    expect(result.iconUrl).toBe(testProcess.iconUrl);
    expect(result.displayTarget.displayTarget).toBe(DisplayTargetEnum.ALL);
    expect(result.displayTarget.married).toBe(YesNoUnsetEnum.YES);
    expect(result.displayTarget.hasChildren).toBe(YesNoUnsetEnum.NO);
    expect(result.displayTarget.memberAge.memberAgeMin).toBe(20);
    expect(result.displayTarget.memberAge.memberAgeMax).toBe(30);
    expect(result.displayTarget.childAge.childAgeMin).toBe(3);
    expect(result.displayTarget.childAge.childAgeMax).toBe(6);
    expect(result.displayTarget.residenceArea).toBe("東京都,大阪府");
    expect(result.displayTarget.interestedGenres).toBe("スポーツ,音楽");
    expect(result.publicUrl).toBe(`${process.env.NEXT_PUBLIC_APP_URL}/process`);
  });

  it("存在しないIDの場合はエラーが発生する", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    await expect(getProcess("non-existent-id")).rejects.toThrow(
      "手続き情報が見つかりません",
    );
  });
});
