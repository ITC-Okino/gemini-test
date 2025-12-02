import { beforeEach } from "node:test";
import * as authModule from "@/core/lib/auth/user/current";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import { db, userChildren, userPersonalizations } from "@/db";
import { YesNoUnsetEnum } from "@/db/schema/contents.enum";
import { generateTestUserPersonalization } from "@/tests/generators/generate-test-user-personalization";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import type { UpdateUserPersonalizationModelType } from "./models";
import { updateUserPersonalizationAction } from "./update-user-personalization-action";

describe("updateUserPersonalizationAction", async () => {
  // テストユーザーの生成
  const testUserWithAccount = await generateTestUserWithAccount();

  // テストユーザーの取得
  const testUserAccount = testUserWithAccount.userAccount;

  // テストユーザーパーソナライゼーションの生成
  const testUserPersonalization = await generateTestUserPersonalization({
    userAccountId: testUserAccount.id,
  });

  afterAll(() => {
    // モックのリセット
    vi.resetAllMocks();
  });

  beforeEach(async () => {
    // データベースの状態をリセット
    await db
      .delete(userChildren)
      .where(eq(userChildren.id, testUserAccount.id));
    await db
      .delete(userPersonalizations)
      .where(eq(userPersonalizations.id, testUserPersonalization.id));

    // テストユーザーパーソナライゼーションを再作成
    await generateTestUserPersonalization({
      userAccountId: testUserAccount.id,
    });

    // checkCurrentUserのモック
    vi.spyOn(authModule, "checkCurrentUser").mockResolvedValue(
      testUserWithAccount,
    );
  });

  it("正常にユーザーのパーソナライズ情報が更新される", async () => {
    // 認証モックの追加
    vi.spyOn(authModule, "checkCurrentUser").mockResolvedValue(
      testUserWithAccount,
    );

    const testData: UpdateUserPersonalizationModelType = {
      id: testUserPersonalization.id,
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

    // テストの実行前にデータが存在することを確認
    const [existingData] = await db
      .select()
      .from(userPersonalizations)
      .where(eq(userPersonalizations.id, testData.id));

    expect(existingData).toBeDefined(); // データが存在することを確認

    const result = await updateUserPersonalizationAction({ data: testData });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
    expect(result.data).toBeDefined();
    expect(result.data?.id).toBe(testData.id);

    // データベースの更新が正しく行われたか確認
    const [updatedPersonalization] = await db
      .select()
      .from(userPersonalizations)
      .where(eq(userPersonalizations.id, testData.id));

    const userChildrenResult = await db
      .select()
      .from(userChildren)
      .where(eq(userChildren.userPersonalizationId, testData.id));

    // db.update が正しく呼び出されたか確認
    expect(updatedPersonalization).toMatchObject({
      id: testData.id,
      married: updatedPersonalization.married,
      hasChildren: updatedPersonalization.hasChildren,
      interestedGenres: updatedPersonalization.interestedGenres,
    });

    expect(userChildrenResult).toHaveLength(2);
    expect(userChildrenResult[0]).toMatchObject({
      dateOfBirth: "20150520",
      gender: "MAN",
    });
    expect(userChildrenResult[1]).toMatchObject({
      dateOfBirth: "20180815",
      gender: "WOMAN",
    });
  });

  it("バリデーションエラーの場合、エラーが返される", async () => {
    const invalidData = {
      // 必須フィールドを省略
      id: "test-id",
    };

    // @ts-ignore
    const result = await updateUserPersonalizationAction({ data: invalidData });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
    expect(result.cause).toBeDefined();
    expect(result.cause.title).toBe("想定外のエラーが発生しました");
  });

  it("退会予定の利用者の場合、エラーが返却されること", async () => {
    // 退会予定のテストユーザーを生成
    const testUserWithScheduledCancellation = await generateTestUserWithAccount(
      {
        userAccount: {
          cancelScheduledDate: "2025-02-20", // 退会予定日をセット
        },
      },
    );

    // checkCurrentUserのモックを退会予定ユーザーで上書き
    vi.spyOn(authModule, "checkCurrentUser").mockResolvedValue(
      testUserWithScheduledCancellation,
    );

    const testData: UpdateUserPersonalizationModelType = {
      id: testUserPersonalization.id,
      married: YesNoUnsetEnum.YES,
      hasChildren: YesNoUnsetEnum.YES,
      interestedGenres: {
        genre1: true,
        genre2: false,
      },
    };

    const result = await updateUserPersonalizationAction({ data: testData });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
    expect(result.cause).toEqual({
      title: "想定外のエラーが発生しました",
      description: errorMessages.SERVER_RESPONSE_ERROR,
    });
  });

  it("データベースエラーの場合、エラーが返される", async () => {
    // テスト自治体の作成
    const testUser = await generateTestUserWithAccount();
    vi.spyOn(authModule, "checkCurrentUser").mockResolvedValue(testUser);

    const testData: UpdateUserPersonalizationModelType = {
      id: testUserPersonalization.id,
      providerArea: "test-area-id",
      married: YesNoUnsetEnum.YES,
      hasChildren: YesNoUnsetEnum.NO,
      interestedGenres: {
        genre1: true,
      },
      userChildren: [],
    };

    // データベース操作でエラーを発生させる
    vi.spyOn(db, "transaction").mockRejectedValue(new Error("Database error"));

    const result = await updateUserPersonalizationAction({ data: testData });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
    expect(result.cause).toBeDefined();
    expect(result.cause.title).toBe("想定外のエラーが発生しました");
  });
});
