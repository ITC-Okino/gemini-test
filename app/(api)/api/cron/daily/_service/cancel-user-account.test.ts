import { dateFormat } from "@/core/lib/date";
import { getId } from "@/core/lib/utils/id";
import { db, userAccounts, userChildren, userPersonalizations } from "@/db";
import { ActiveStatusEnum } from "@/db/schema/user.enum";
import {
  generateTestUserWithAccount,
  getTestAccountFromUser,
} from "@/tests/generators/generate-test-user-with-account";
import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { cancelUserAccount } from "./cancel-user-account";

describe("退会処理サービス", () => {
  it("退会予定日が過ぎたアカウントを正常に処理できる", async () => {
    // テストデータを作成
    const testUser = await generateTestUserWithAccount({
      userAccount: { cancelScheduledDate: "2024-01-01" },
    });
    const testAccount = await getTestAccountFromUser(testUser);

    const testPersonalization = await db
      .insert(userPersonalizations)
      .values({
        id: crypto.randomUUID(),
        userAccountId: testAccount.id,
        providerArea: "東京都",
        married: true,
        hasChildren: true,
        interestedGenres: "育児,教育",
      })
      .returning()
      .get();

    await db.insert(userChildren).values([
      {
        id: getId(),
        userPersonalizationId: testPersonalization.id,
        dateOfBirth: "20200101",
        gender: "MAN",
      },
      {
        id: getId(),
        userPersonalizationId: testPersonalization.id,
        dateOfBirth: "20220101",
        gender: "WOMAN",
      },
    ]);

    // サービスを実行
    await cancelUserAccount();

    // アカウントデータが正しく匿名化されたことを確認
    const updatedAccount = await db
      .select()
      .from(userAccounts)
      .where(eq(userAccounts.id, testAccount.id))
      .get();

    if (!updatedAccount) {
      throw new Error("Account not found");
    }

    const { updatedAt: testUpdatedAt, ...accountWithoutUpdatedAt } =
      testAccount;
    const { updatedAt: currentUpdatedAt, ...updatedAccountWithoutUpdatedAt } =
      updatedAccount;

    expect(updatedAccountWithoutUpdatedAt).toEqual({
      ...accountWithoutUpdatedAt,
      status: ActiveStatusEnum.INACTIVE,
      userId: null,
      name: "",
      kana: "",
      zip: "",
      prefecture: "",
      city: "",
      address1: "",
      tel: "",
      dateOfBirth: null,
      gender: null,
      changeToEmail: null,
    });

    // パーソナライゼーションデータが削除されていることを確認
    const personalization = await db
      .select()
      .from(userPersonalizations)
      .where(eq(userPersonalizations.userAccountId, testAccount.id))
      .get();
    expect(personalization).toBeUndefined();

    // 子供のデータが削除されていることを確認
    const children = await db
      .select()
      .from(userChildren)
      .where(eq(userChildren.userPersonalizationId, testPersonalization.id));
    expect(children).toHaveLength(0);
  });

  it("複数の退会予定アカウントを一括で処理できる", async () => {
    // テストデータを作成
    const testUser = await generateTestUserWithAccount({
      userAccount: { cancelScheduledDate: "2024-01-01" },
    });
    const testUser2 = await generateTestUserWithAccount({
      userAccount: { cancelScheduledDate: "2024-01-01" },
    });

    await cancelUserAccount();

    // すべてのアカウントが正しく匿名化されていることを確認
    for (const user of [testUser, testUser2]) {
      const updatedAccount = await db
        .select()
        .from(userAccounts)
        .where(eq(userAccounts.id, user.userAccount.id))
        .get();

      if (!updatedAccount) {
        throw new Error("Account not found");
      }

      expect(updatedAccount.status).toBe(ActiveStatusEnum.INACTIVE);
      expect(updatedAccount.userId).toBeNull();
      expect(updatedAccount.name).toBe("");
    }
  });

  it("退会予定日が未来の場合は処理されない", async () => {
    // 未来の退会予定日を持つアカウントを作成
    const futureDate = dateFormat(
      new Date(Date.now() + 24 * 60 * 60 * 1000),
      "yyyy-MM-dd",
    );

    const testUser = await generateTestUserWithAccount({
      userAccount: { cancelScheduledDate: futureDate },
    });
    const testAccount = await getTestAccountFromUser(testUser);

    await cancelUserAccount();

    // アカウントデータが変更されていないことを確認
    const unchangedAccount = await db
      .select()
      .from(userAccounts)
      .where(eq(userAccounts.id, testAccount.id))
      .get();

    if (!unchangedAccount) {
      throw new Error("Account not found");
    }

    expect(unchangedAccount).toEqual(testAccount);
  });
});
