/**
 * ユーザーアカウント関連のシードデータを生成する
 *
 * ・ユーザーアカウント
 * ・ユーザーパーソナライズ情報・子供情報
 */
import { siteConfig } from "@/app/_config/site-config";
import { DateTime } from "@/core/lib/date";
import {
  db,
  userAccounts,
  userChildren,
  userPersonalizations,
  users,
} from "..";

/**
 * ユーザーアカウントのシードデータを生成する
 *
 * @returns 生成したユーザーアカウントの配列
 */
async function seedUserAccount() {
  // 利用者を追加
  const userList = await db
    .insert(users)
    .values([
      {
        name: "test user active",
        email: "user-active@example.com",
      },
      {
        name: "test user inactive",
        email: "user-inactive@example.com",
      },
    ])
    .returning({
      id: users.id,
    });

  // 利用者アカウントを追加
  return await db
    .insert(userAccounts)
    .values([
      {
        userId: userList[0].id,
        name: "test user active",
        kana: "てすとゆーざーあくてぃぶ",
        zip: "1234567",
        prefecture: "13",
        city: "千代田区",
        address1: "1-1-1",
        tel: "09012345678",
        dateOfBirth: "20000101",
        gender: "MAN",
        status: "ACTIVE",
      },
      {
        userId: userList[1].id,
        name: "test user inactive",
        kana: "てすとゆーざーいなくてぃぶ",
        zip: "1234567",
        prefecture: "13",
        city: "千代田区",
        address1: "1-1-1",
        tel: "09012345679",
        dateOfBirth: "20000102",
        gender: "WOMAN",
        status: "INACTIVE",
        cancelScheduledDate: DateTime.now()
          .plus({ days: 30 })
          .toFormat("yyyy-MM-dd"),
      },
    ])
    .returning({
      id: userAccounts.id,
    });
}

/**
 * ユーザーパーソナライズ情報と子供情報を生成する
 *
 * @param userAccountList ユーザーアカウントの配列
 */
async function seedPersonalizationAndChildren(
  userAccountList: { id: string }[],
) {
  // ユーザーのパーソナライズ情報を追加
  const userPersonalizationList = await db
    .insert(userPersonalizations)
    .values(
      userAccountList.map((userAccount) => ({
        userAccountId: userAccount.id,
        providerArea: siteConfig.provider.settings.area[0],
        married: true,
        hasChildren: true, // 子供がいる
        interestedGenres: siteConfig.provider.settings.interestGenre
          .slice(0, 2)
          .join(","), // 興味分野
      })),
    )
    .returning();
  // 子供の情報
  await db.insert(userChildren).values(
    userPersonalizationList.map(
      (personalization) =>
        ({
          userPersonalizationId: personalization.id,
          dateOfBirth: "20200101",
          gender: "MAN",
        }) satisfies typeof userChildren.$inferInsert,
    ),
  );
}

export async function seedUserAccountRelatedData() {
  const userAccountList = await seedUserAccount();
  await seedPersonalizationAndChildren(userAccountList);

  return userAccountList;
}
