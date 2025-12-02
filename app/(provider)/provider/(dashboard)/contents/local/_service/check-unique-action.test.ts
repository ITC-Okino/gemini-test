import { getId } from "@/core/lib/utils/id";
import { contentsLocal, db } from "@/db";
import { describe, expect, it } from "vitest";
import { checkUniqueSlug } from "./check-unique-action";

describe("checkUniqueAction", { sequential: true }, () => {
  it("存在しないスラッグの場合はtrueを返す", async () => {
    const uniqueSlug = `test-${getId()}`;
    const result = await checkUniqueSlug(uniqueSlug);
    expect(result).toBe(true);
  });

  it("既に存在するスラッグの場合はfalseを返す", async () => {
    // テスト用の地域情報を作成
    const testSlug = `test-${getId()}`;
    await db.insert(contentsLocal).values({
      title: "テスト地域情報",
      slug: testSlug,
      description: "テスト地域情報",
      displayTarget: "ALL",
      imageUrl: "https://example.com/image.jpg",
    });

    const result = await checkUniqueSlug(testSlug);
    expect(result).toBe(false);
  });
});
