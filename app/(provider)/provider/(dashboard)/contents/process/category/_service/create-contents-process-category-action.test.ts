import { getId } from "@/core/lib/utils/id";
import { db } from "@/db";
import { contentsProcessCategories } from "@/db/schema/contents";
import { DisplayTargetEnum } from "@/db/schema/contents.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import createContentsProcessCategoryAction from "./create-contents-process-category-action";
import type { CreateContentsProcessCategoryModelType } from "./models";

describe("createContentsProcessCategoryAction", { sequential: true }, () => {
  vi.mock("next/cache", () => ({
    revalidateTag: vi.fn(),
  }));

  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常に手続きカテゴリが作成される (ALL)", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    const testData: CreateContentsProcessCategoryModelType = {
      name: `テストカテゴリ${getId()}`,
      displayTarget: {
        displayTarget: DisplayTargetEnum.ALL,
      },
    };

    const result = await createContentsProcessCategoryAction({
      data: testData,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("想定外のエラーが発生しました");

    expect(result.data).toBeDefined();
    expect(result.data?.id).toBeDefined();

    // データベースの確認
    const [savedCategory] = await db
      .select()
      .from(contentsProcessCategories)
      .where(eq(contentsProcessCategories.id, result.data!.id))
      .limit(1);

    expect(savedCategory).toBeDefined();
    expect(savedCategory.name).toBe(testData.name);
    expect(savedCategory.displayTarget).toBe(
      testData.displayTarget.displayTarget,
    );

    // テストデータの削除
    await db
      .delete(contentsProcessCategories)
      .where(eq(contentsProcessCategories.id, result.data!.id));
  });

  it("正常に手続きカテゴリが作成される (CONDITIONAL)", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    const testData: CreateContentsProcessCategoryModelType = {
      name: `テストカテゴリ${getId()}`,
      displayTarget: {
        displayTarget: DisplayTargetEnum.CONDITIONAL,
        memberAge: {
          memberAgeMin: 20,
          memberAgeMax: 30,
        },
        residenceArea: {
          izumi: true,
          toho: true,
        },
        interestedGenres: {
          food: true,
          sports: true,
        },
        married: "YES",
        hasChildren: "YES",
        childGender: "MAN",
        childAge: {
          childAgeMin: 3,
          childAgeMax: 6,
        },
      },
    };

    const result = await createContentsProcessCategoryAction({
      data: testData,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("想定外のエラーが発生しました");

    // データベースの確認
    const [savedCategory] = await db
      .select()
      .from(contentsProcessCategories)
      .where(eq(contentsProcessCategories.id, result.data!.id))
      .limit(1);

    expect(savedCategory).toBeDefined();
    expect(savedCategory.name).toBe(testData.name);
    expect(savedCategory.displayTarget).toBe(
      testData.displayTarget.displayTarget,
    );
    expect(savedCategory.memberAgeMin).toBe(
      testData.displayTarget.memberAge?.memberAgeMin,
    );
    expect(savedCategory.memberAgeMax).toBe(
      testData.displayTarget.memberAge?.memberAgeMax,
    );
    expect(savedCategory.residenceArea).toBe("izumi,toho");
    expect(savedCategory.interestedGenres).toBe("food,sports");
    expect(savedCategory.married).toBe(true);
    expect(savedCategory.hasChildren).toBe(true);
    expect(savedCategory.childGender).toBe(testData.displayTarget.childGender);
    expect(savedCategory.childAgeMin).toBe(
      testData.displayTarget.childAge?.childAgeMin,
    );
    expect(savedCategory.childAgeMax).toBe(
      testData.displayTarget.childAge?.childAgeMax,
    );

    // テストデータの削除
    await db
      .delete(contentsProcessCategories)
      .where(eq(contentsProcessCategories.id, result.data!.id));
  });

  it("必須項目が不足している場合はエラーが発生する", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    const result = await createContentsProcessCategoryAction({
      //@ts-ignore
      data: {
        name: "テストカテゴリ",
      },
    });

    expect(result.ok).toBe(false);
    if (result.ok) throw new Error("エラーが発生すべき");
    expect(result.cause?.title).toBe("想定外のエラーが発生しました");
  });

  it("自治体担当者より下位権限のユーザーが作成を試みるとエラーが発生する", async () => {
    const testMerchant = await generateTestMerchant();
    const testUser = await generateTestUserWithMerchant({
      merchantId: testMerchant.id,
    });
    mockCheckCurrentUser(testUser);

    const testData: CreateContentsProcessCategoryModelType = {
      name: `テストカテゴリ${getId()}`,
      displayTarget: {
        displayTarget: DisplayTargetEnum.ALL,
      },
    };

    const result = await createContentsProcessCategoryAction({
      data: testData,
    });

    expect(result.ok).toBe(false);
    if (result.ok) throw new Error("エラーが発生すべき");
    expect(result.cause?.title).toBe("想定外のエラーが発生しました");
  });

  it("既存のカテゴリと同じ名前の場合はエラーが発生する", async () => {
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
        displayOrder: 0,
      })
      .returning();

    const testData: CreateContentsProcessCategoryModelType = {
      name: existingName, // 既存のカテゴリと同じ名前
      displayTarget: {
        displayTarget: DisplayTargetEnum.ALL,
      },
    };

    const result = await createContentsProcessCategoryAction({
      data: testData,
    });

    expect(result.ok).toBe(false);
    if (result.ok) throw new Error("エラーが発生すべき");
    expect(result.cause?.title).toBe("想定外のエラーが発生しました");

    // テストデータの削除
    await db
      .delete(contentsProcessCategories)
      .where(eq(contentsProcessCategories.id, existingCategory.id));
  });
});
