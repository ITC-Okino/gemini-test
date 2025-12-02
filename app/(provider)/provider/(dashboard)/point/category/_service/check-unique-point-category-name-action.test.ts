import { db, pointCategories } from "@/db";
import { describe, expect, it } from "vitest";
import { checkUniquePointCategoryNameAction } from "./check-unique-point-category-name-action";

describe("check-unique-point-category-name-action", () => {
  it("同じ名前のポイント種別が存在しない場合は重複していないとみなす", async () => {
    const actual = await checkUniquePointCategoryNameAction(
      "重複チェック用テストポイント",
    );
    expect(actual).toBe(true);
  });

  it("同じ名前のポイント種別が存在する場合は重複とみなす", async () => {
    // テストデータを作成
    const name = "重複チェック用テストポイント";
    await db.insert(pointCategories).values({
      name,
      description: "テスト用のポイント種別です",
      displayOrder: 1,
    });

    const actual = await checkUniquePointCategoryNameAction(name);
    expect(actual).toBe(false);
  });
});
