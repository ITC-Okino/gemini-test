import { getId } from "@/core/lib/utils/id";
import { contentsInformation, db } from "@/db";
import { describe, expect, it } from "vitest";
import { checkUniqueSlug } from "./check-unique-action";

describe("checkUniqueAction", { sequential: true }, () => {
  it("存在しないスラッグの場合はtrueを返す", async () => {
    const uniqueSlug = `test-${getId()}`;
    const result = await checkUniqueSlug(uniqueSlug);
    expect(result).toBe(true);
  });

  it("既に存在するスラッグの場合はfalseを返す", async () => {
    // テスト用のお知らせを作成
    const testSlug = `test-${getId()}`;
    await db.insert(contentsInformation).values({
      title: "テストお知らせ",
      slug: testSlug,
      displayTarget: "ALL",
    });

    const result = await checkUniqueSlug(testSlug);
    expect(result).toBe(false);
  });
});
