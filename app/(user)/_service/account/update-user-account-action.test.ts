import { errorMessages } from "@/core/lib/exceptions/error-message";
import { convertYmdToString } from "@/core/lib/utils/string";
import { db, userAccounts } from "@/db";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { eq } from "drizzle-orm/expressions";
import { afterAll, describe, expect, it, vi } from "vitest";
import mockCheckUserWithAccount from "../provider/mock/mock-check-user-with-account";
import type { UpdateUserAccountModelType } from "./models";
import { updateUserAccountAction } from "./update-user-account-action";

describe("updateUserAccountAction", async () => {
  // テストアカウントユーザーの生成
  const testUserWithAccount = await generateTestUserWithAccount();

  // テストアカウントユーザーの取得
  const testUserAccount = testUserWithAccount.userAccount;

  // テストデータの生成
  const testUserUpdateInput: UpdateUserAccountModelType = {
    id: testUserAccount.id,
    name: "更新太郎",
    kana: "こうしんたろう",
    address: {
      zip: "9876543",
      prefecture: "02",
      city: "更新市",
      address1: "更新町2-2-2",
    },
    tel: "9876543210",
    dateOfBirth: {
      year: 1995,
      month: 5,
      day: 5,
    },
    gender: "WOMAN",
  };

  afterAll(() => {
    // モックのリセット
    vi.resetAllMocks();
  });

  it("正常にユーザーアカウントが更新される", async () => {
    mockCheckUserWithAccount(testUserWithAccount);
    const result = await updateUserAccountAction({ data: testUserUpdateInput });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error(errorMessages.UnexpectedError);
    }
    expect(result.data).toBeDefined();
    expect(result.data?.id).toBe(testUserUpdateInput.id);

    // データベースの更新が正しく行われたか確認
    const [updatedUserAccount] = await db
      .select()
      .from(userAccounts)
      .where(eq(userAccounts.id, testUserUpdateInput.id));

    // db.update が正しく呼び出されたか確認
    expect(updatedUserAccount).toMatchObject({
      id: testUserUpdateInput.id,
      name: testUserUpdateInput.name,
      kana: testUserUpdateInput.kana,
      zip: testUserUpdateInput.address?.zip,
      prefecture: testUserUpdateInput.address?.prefecture,
      city: testUserUpdateInput.address?.city,
      address1: testUserUpdateInput.address?.address1,
      tel: testUserUpdateInput.tel,
      dateOfBirth: convertYmdToString(testUserUpdateInput.dateOfBirth!),
      gender: testUserUpdateInput.gender,
    });
  });

  it("バリデーションエラーの場合、エラーが返される", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    const invalidData = {
      // 必須フィールドを省略
      id: "test-id",
    };

    const result = await updateUserAccountAction({
      data: {
        ...testUserUpdateInput,
        ...invalidData,
      },
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error(errorMessages.UnexpectedError);
    }
    expect(result.cause).toBeDefined();
    expect(result.cause.title).toBe(errorMessages.UnexpectedError);
  });

  it("データベースエラーの場合、エラーが返される", async () => {
    // データベース操作でエラーを発生させる
    vi.spyOn(db, "update").mockRejectedValue(new Error("Database error"));

    const result = await updateUserAccountAction({ data: testUserUpdateInput });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error(errorMessages.UnexpectedError);
    }
    expect(result.cause).toBeDefined();
    expect(result.cause.title).toBe(errorMessages.UnexpectedError);
  });

  it("退会予定の利用者の場合、エラーが返却されること", async () => {
    const testUserWithScheduledCancellation = await generateTestUserWithAccount(
      {
        userAccount: {
          cancelScheduledDate: "2025-02-20", // 退会予定日をセット
        },
      },
    );

    mockCheckUserWithAccount(testUserWithScheduledCancellation);

    const result = await updateUserAccountAction({
      data: testUserUpdateInput,
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error(errorMessages.UnexpectedError);
    }
    expect(result.cause).toEqual({
      title: "想定外のエラーが発生しました",
      description: errorMessages.SERVER_RESPONSE_ERROR,
    });
  });
});
