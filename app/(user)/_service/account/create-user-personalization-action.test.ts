import * as authModule from "@/core/lib/auth/user/current";
import { db } from "@/db";
import { YesNoUnsetEnum } from "@/db/schema/contents.enum";
import { generateTestUser } from "@/tests/generators/generate-test-user";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { afterAll, describe, expect, it, vi } from "vitest";
import mockCheckUserWithAccount from "../provider/mock/mock-check-user-with-account";
import { createUserPersonalizationAction } from "./create-user-personalization-action";
import type { CreateUserPersonalizationModelType } from "./models";

describe("createUserPersonalizationAction", async () => {
  const testUserWithAccount = await generateTestUserWithAccount();

  afterAll(() => {
    // モックのリセット
    vi.resetAllMocks();
  });

  it("正常にユーザーのパーソナライズ情報が作成される", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    const testData: CreateUserPersonalizationModelType = {
      married: YesNoUnsetEnum.YES,
      hasChildren: YesNoUnsetEnum.YES,
      interestedGenres: {
        genre1: true,
        genre2: false,
      },
      userChildren: [
        {
          dateOfBirth: {
            year: 2015,
            month: 5,
            day: 20,
          },
          gender: "MAN",
        },
        {
          dateOfBirth: {
            year: 2018,
            month: 8,
            day: 15,
          },
          gender: "WOMAN",
        },
      ],
    };

    const result = await createUserPersonalizationAction({ data: testData });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
    expect(result.data).toBeDefined();
    expect(result.data?.id).toBeDefined();

    // データベースに正しく保存されたか確認
    const [savedPersonalization] = await db.query.userPersonalizations.findMany(
      {
        where: (userPersonalizations, { eq }) =>
          eq(userPersonalizations.id, result.data!.id),
        with: {
          userChildren: true,
        },
      },
    );

    expect(savedPersonalization).toBeDefined();
    expect(savedPersonalization!.providerArea).toBe(
      testData.providerArea || null,
    );
    expect(savedPersonalization!.married).toBe(true);
    expect(savedPersonalization!.hasChildren).toBe(true);
    expect(
      savedPersonalization!.interestedGenres?.split(",").length,
    ).toBeGreaterThanOrEqual(1);
    expect(savedPersonalization!.userChildren?.length).toBeGreaterThanOrEqual(
      2,
    );
  });

  it("バリデーションエラーの場合、エラーが返される", async () => {
    const testUser = await generateTestUser({});
    vi.spyOn(authModule, "checkCurrentUser").mockResolvedValue(testUser);

    const invalidData = {
      // 必須フィールドを省略
      providerArea: "test-area",
    };

    // @ts-ignore
    const result = await createUserPersonalizationAction({ data: invalidData });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
    expect(result.cause).toBeDefined();
    expect(result.cause.title).toBe("想定外のエラーが発生しました");
  });

  it("データベースエラーの場合、エラーが返される", async () => {
    mockCheckUserWithAccount(testUserWithAccount);
    vi.spyOn(db, "insert").mockRejectedValue(new Error("Database error"));

    const testData: CreateUserPersonalizationModelType = {
      providerArea: "test-area",
      married: YesNoUnsetEnum.YES,
      hasChildren: YesNoUnsetEnum.YES,
      interestedGenres: {
        genre1: true,
        genre2: false,
      },
      userChildren: [],
    };

    const result = await createUserPersonalizationAction({ data: testData });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
    expect(result.cause).toBeDefined();
    expect(result.cause.title).toBe("想定外のエラーが発生しました");
  });
});
