import { getId } from "@/core/lib/utils/id";
import { db } from "@/db";
import { contentsProcessCategories } from "@/db/schema/contents";
import { DisplayTargetEnum, YesNoUnsetEnum } from "@/db/schema/contents.enum";
import { ChildGenderEnum } from "@/db/schema/user.enum";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import type { UpdateContentsProcessCategoryModelType } from "./models";
import updateContentsProcessCategoryAction from "./update-contents-process-category-action";

describe("updateContentsProcessCategoryAction", { sequential: true }, () => {
  vi.mock("next/cache", () => ({
    revalidateTag: vi.fn(),
  }));

  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常に手続きカテゴリが更新される", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    // テスト用のカテゴリを作成
    const [testCategory] = await db
      .insert(contentsProcessCategories)
      .values({
        name: `テストカテゴリ${getId()}`,
        displayTarget: DisplayTargetEnum.ALL,
        memberAgeMin: 20,
        memberAgeMax: 30,
        residenceArea: "area1,area2",
        interestedGenres: "genre1,genre2",
        married: true,
        hasChildren: true,
        childGender: ChildGenderEnum.WOMAN,
        childAgeMin: 3,
        childAgeMax: 6,
      })
      .returning();

    const updateData: UpdateContentsProcessCategoryModelType = {
      id: testCategory.id,
      name: `更新後のカテゴリ名${getId()}`,
      displayTarget: {
        displayTarget: DisplayTargetEnum.CONDITIONAL,
        memberAge: {
          memberAgeMin: 25,
          memberAgeMax: 35,
        },
        residenceArea: {
          area3: true,
          area4: true,
        },
        interestedGenres: {
          genre3: true,
          genre4: true,
        },
        married: YesNoUnsetEnum.NO,
        hasChildren: YesNoUnsetEnum.NO,
        childGender: ChildGenderEnum.WOMAN,
        childAge: {
          childAgeMin: 4,
          childAgeMax: 7,
        },
      },
    };

    const result = await updateContentsProcessCategoryAction({
      data: updateData,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
    expect(result.data).toBeDefined();
    expect(result.data?.id).toBe(testCategory.id);
    expect(result.data?.name).toBe(updateData.name);

    // データベースが正しく更新されたか確認
    const [updatedCategory] = await db
      .select()
      .from(contentsProcessCategories)
      .where(eq(contentsProcessCategories.id, testCategory.id))
      .limit(1);

    expect(updatedCategory).toBeDefined();
    expect(updatedCategory.name).toBe(updateData.name);
    expect(updatedCategory.displayTarget).toBe(
      updateData.displayTarget?.displayTarget,
    );
    expect(updatedCategory.memberAgeMin).toBe(
      updateData.displayTarget?.memberAge?.memberAgeMin,
    );
    expect(updatedCategory.memberAgeMax).toBe(
      updateData.displayTarget?.memberAge?.memberAgeMax,
    );
    expect(updatedCategory.residenceArea).toBe("area3,area4");
    expect(updatedCategory.interestedGenres).toBe("genre3,genre4");
    expect(updatedCategory.married).toBe(false);
    expect(updatedCategory.hasChildren).toBe(false);
    expect(updatedCategory.childGender).toBe(
      updateData.displayTarget?.childGender,
    );
    expect(updatedCategory.childAgeMin).toBe(
      updateData.displayTarget?.childAge?.childAgeMin,
    );
    expect(updatedCategory.childAgeMax).toBe(
      updateData.displayTarget?.childAge?.childAgeMax,
    );
  });

  it("部分的な更新が正常に動作する", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    // テスト用のカテゴリを作成
    const [testCategory] = await db
      .insert(contentsProcessCategories)
      .values({
        name: `テストカテゴリ${getId()}`,
        displayTarget: DisplayTargetEnum.ALL,
      })
      .returning();

    const updateData: UpdateContentsProcessCategoryModelType = {
      id: testCategory.id,
      name: `更新後のカテゴリ名${getId()}`,
      displayTarget: {
        displayTarget: DisplayTargetEnum.ALL,
      },
    };

    const result = await updateContentsProcessCategoryAction({
      data: updateData,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }

    const [updatedCategory] = await db
      .select()
      .from(contentsProcessCategories)
      .where(eq(contentsProcessCategories.id, testCategory.id))
      .limit(1);

    expect(updatedCategory.name).toBe(updateData.name);
    expect(updatedCategory.displayTarget).toBe(
      updateData.displayTarget?.displayTarget,
    );
  });

  it("存在しないIDの場合はエラーが発生する", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    const result = await updateContentsProcessCategoryAction({
      data: {
        id: "non-existent-id",
        name: "テストカテゴリ",
        displayTarget: {
          displayTarget: DisplayTargetEnum.ALL,
        },
      },
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("エラーが発生すべき");
    }
    expect(result.cause?.title).toBe("想定外のエラーが発生しました");
  });

  it("他のカテゴリと同じ名前に更新しようとするとエラーが発生する", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    // テスト用の既存カテゴリを作成
    const existingName = `テストカテゴリ${getId()}`;
    const [existingCategory] = await db
      .insert(contentsProcessCategories)
      .values({
        name: existingName,
        displayTarget: DisplayTargetEnum.ALL,
      })
      .returning();

    // 更新対象のカテゴリを作成
    const [targetCategory] = await db
      .insert(contentsProcessCategories)
      .values({
        name: `テストカテゴリ${getId()}`,
        displayTarget: DisplayTargetEnum.ALL,
      })
      .returning();

    const updateData: UpdateContentsProcessCategoryModelType = {
      id: targetCategory.id,
      name: existingName, // 既存のカテゴリと同じ名前
      displayTarget: {
        displayTarget: DisplayTargetEnum.ALL,
      },
    };

    const result = await updateContentsProcessCategoryAction({
      data: updateData,
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("エラーが発生すべき");
    }
    expect(result.cause?.title).toBe("想定外のエラーが発生しました");

    // テストデータの削除
    await db
      .delete(contentsProcessCategories)
      .where(eq(contentsProcessCategories.id, existingCategory.id));
    await db
      .delete(contentsProcessCategories)
      .where(eq(contentsProcessCategories.id, targetCategory.id));
  });
});
