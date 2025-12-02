import { db, userChildren, userPersonalizations } from "@/db";
import { YesNoUnsetEnum } from "@/db/schema/contents.enum";
import { generateTestUser } from "@/tests/generators/generate-test-user";
import {
  type TestUserWithAccountReturnType,
  generateTestUserWithAccount,
} from "@/tests/generators/generate-test-user-with-account";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import mockCheckUserWithAccount from "../provider/mock/mock-check-user-with-account";
import type { RegisteredUserWithAccount } from "../provider/user-with-account";
import { getUserPersonalization } from "./get-user-personalization";

describe("getUserPersonalization", async () => {
  let testUserAccount: TestUserWithAccountReturnType;

  beforeEach(async () => {
    // テスト用のユーザーアカウントを作成
    testUserAccount = await generateTestUserWithAccount();
    mockCheckUserWithAccount(testUserAccount);
  });

  afterAll(async () => {
    vi.clearAllMocks();
    vi.restoreAllMocks();
  });

  it("利用者のパーソナライズ情報を正常に取得できること", async () => {
    // テスト用のパーソナライズ情報を作成
    const [testUserPersonalization] = await db
      .insert(userPersonalizations)
      .values({
        userAccountId: testUserAccount.userAccount.id,
        married: true,
        hasChildren: true,
      })
      .returning();

    // テスト用の子供情報を作成
    await db.insert(userChildren).values([
      {
        userPersonalizationId: testUserPersonalization.id,
        dateOfBirth: "20200101",
        gender: "MAN",
      },
      {
        userPersonalizationId: testUserPersonalization.id,
        dateOfBirth: "20220101",
        gender: "WOMAN",
      },
    ]);

    const result = await getUserPersonalization();
    expect(result).toMatchObject({
      id: testUserPersonalization.id,
      married: YesNoUnsetEnum.YES,
      hasChildren: YesNoUnsetEnum.YES,
      userChildren: expect.arrayContaining([
        expect.objectContaining({
          dateOfBirth: "20200101",
          gender: "MAN",
        }),
        expect.objectContaining({
          dateOfBirth: "20220101",
          gender: "WOMAN",
        }),
      ]),
    });
  });

  it("パーソナライズ情報が存在しない場合、新規作成されること", async () => {
    const result = await getUserPersonalization();

    expect(result).toMatchObject({
      id: expect.any(String),
      providerArea: null,
      married: YesNoUnsetEnum.UNSET,
      hasChildren: YesNoUnsetEnum.UNSET,
      interestedGenres: [],
      userChildren: [],
    });

    // パーソナライズ情報が作成されたことを確認
    const createdUserPersonalization =
      await db.query.userPersonalizations.findFirst({
        where: (userPersonalizations, { eq }) =>
          eq(userPersonalizations.id, result.id),
      });

    expect(createdUserPersonalization).toMatchObject({
      id: result.id,
      providerArea: null,
      married: null,
      hasChildren: null,
      interestedGenres: null,
    });
  });
  // テストユーザーを作成
  const unauthorizedUser = await generateTestUser();
  it("存在しない利用者の場合、エラーがスローされること", async () => {
    mockCheckUserWithAccount(unauthorizedUser as RegisteredUserWithAccount);

    await expect(getUserPersonalization()).rejects.toThrow();
  });
});
