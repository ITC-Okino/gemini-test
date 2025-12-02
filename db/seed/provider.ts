/**
 * 自治体関連データの生成
 *
 * ・自治体メンバー
 * ・自治体部門
 */

import { db, providerDivisions, providerMembers, users } from "..";

/**
 * 自治体メンバーのシードデータを生成する
 */
async function seedProviderMember() {
  // 自治体管理者を追加
  const providerAdminUser = await db
    .insert(users)
    .values([
      {
        name: "provider admin",
        email: "provider-admin@example.com",
      },
      {
        name: "inactive provider admin",
        email: "provider-admin-inactive@example.com",
      },
    ])
    .returning();
  await db.insert(providerMembers).values(
    providerAdminUser.map((user) => {
      const isInactive = user.email?.includes("inactive");
      return {
        name: `自治体　管理者${isInactive ? "（無効）" : ""}`,
        nameKana: `じちたい かんりしゃ${isInactive ? " むこう" : ""}`,
        userId: user.id,
        role: "ADMIN",
        status: isInactive ? "INACTIVE" : "ACTIVE",
      } satisfies typeof providerMembers.$inferInsert;
    }),
  );

  // 自治体担当者追加
  const providerMemberUser = await db
    .insert(users)
    .values([
      {
        name: "provider member",
        email: "provider-member@example.com",
      },
      {
        name: "inactive provider member",
        email: "provider-member-inactive@example.com",
      },
    ])
    .returning();
  await db.insert(providerMembers).values(
    providerMemberUser.map((user) => {
      const isInactive = user.email?.includes("inactive");
      return {
        name: `自治体　担当者${isInactive ? "（無効）" : ""}`,
        nameKana: `じちたい たんとうしゃ${isInactive ? " むこう" : ""}`,
        userId: user.id,
        role: "MEMBER",
        status: isInactive ? "INACTIVE" : "ACTIVE",
      } satisfies typeof providerMembers.$inferInsert;
    }),
  );
}

/**
 * 自治体部門のシードデータを生成する
 */
async function seedProviderDivisions() {
  // 部門データを定義
  const divisions = [
    {
      customId: "DIV001",
      name: "総務部",
      signature: "総務部の署名",
    },
    {
      customId: "DIV002",
      name: "財務部",
      signature: "財務部の署名",
    },
  ];

  // 部門データをDBに挿入
  await db.insert(providerDivisions).values(divisions);
}

/**
 * 自治体関連データのシードデータを生成する
 */
export async function seedProviderRelatedData() {
  await seedProviderMember();
  await seedProviderDivisions();
}
