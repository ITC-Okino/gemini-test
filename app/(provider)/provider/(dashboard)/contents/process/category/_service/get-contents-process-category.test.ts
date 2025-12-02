import { NotFoundError } from "@/core/lib/exceptions";
import { db } from "@/db";
import { contentsProcessCategories } from "@/db/schema/contents";
import { DisplayTargetEnum, YesNoUnsetEnum } from "@/db/schema/contents.enum";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { getContentsProcessCategory } from "./get-contents-process-category";

describe("getContentsProcessCategory", async () => {
  const testUserWithProviderAdmin = await generateTestUserWithProvider({
    role: "ADMIN",
  });
  const testUserWithAccount = await generateTestUserWithAccount();
  const testId = crypto.randomUUID();
  let categoryId: string;

  beforeAll(async () => {
    // テスト用のカテゴリを作成
    const [result] = await db
      .insert(contentsProcessCategories)
      .values({
        name: `子育て支援_${testId}`,
        displayOrder: 1,
        displayTarget: DisplayTargetEnum.CONDITIONAL,
        memberAgeMin: 20,
        memberAgeMax: 45,
        residenceArea: "東京都,神奈川県",
        interestedGenres: "育児,教育",
        married: true,
        hasChildren: true,
        childGender: "UNSPECIFIED",
        childAgeMin: 0,
        childAgeMax: 6,
      })
      .returning({ id: contentsProcessCategories.id });

    categoryId = result.id;
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("手続きカテゴリを正常に取得できること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    const result = await getContentsProcessCategory({ id: categoryId });

    expect(result).toMatchObject({
      id: categoryId,
      name: expect.stringContaining("子育て支援"),
      displayOrder: 1,
      displayTarget: {
        displayTarget: DisplayTargetEnum.CONDITIONAL,
        memberAge: {
          memberAgeMin: 20,
          memberAgeMax: 45,
        },
        residenceArea: "東京都,神奈川県",
        interestedGenres: "育児,教育",
        married: YesNoUnsetEnum.YES,
        hasChildren: YesNoUnsetEnum.YES,
        childGender: "UNSPECIFIED",
        childAge: {
          childAgeMin: 0,
          childAgeMax: 6,
        },
      },
    });
  });

  it("ユーザーが自治体の管理者でない場合、エラーがスローされること", async () => {
    await mockCheckCurrentUser(testUserWithAccount);

    await expect(
      getContentsProcessCategory({ id: categoryId }),
    ).rejects.toThrow();
  });

  it("存在しないIDの場合、NotFoundErrorがスローされること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);
    const nonExistentId = crypto.randomUUID();

    await expect(
      getContentsProcessCategory({ id: nonExistentId }),
    ).rejects.toThrow(NotFoundError);
  });
});
