import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { userAccountAddressWithZipDisplayFn } from "@/core/lib/display-fn";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db, userAccounts, users } from "@/db";
import { eq } from "drizzle-orm";

/**
 * 利用者のアカウント情報を取得する
 */
export async function getUserAccount({
  userAccountId,
}: {
  userAccountId: string;
}) {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（運営会社の管理者 or 自治体の管理者・担当者のみ）
  checkUserAccess("provider", {
    user,
  });

  // 利用者の情報を取得
  const [userAccount] = await db
    .select({
      id: userAccounts.id,
      name: userAccounts.name,
      kana: userAccounts.kana,
      zip: userAccounts.zip,
      prefecture: userAccounts.prefecture,
      city: userAccounts.city,
      address1: userAccounts.address1,
      tel: userAccounts.tel,
      dateOfBirth: userAccounts.dateOfBirth,
      gender: userAccounts.gender,
      status: userAccounts.status,
      user: {
        id: users.id,
        email: users.email,
      },
    })
    .from(userAccounts)
    .innerJoin(users, eq(userAccounts.userId, users.id))
    .where(eq(userAccounts.id, userAccountId));

  if (!userAccount) {
    throw new Error("User account not found");
  }

  return {
    ...userAccount,
    address: userAccountAddressWithZipDisplayFn({
      zip: userAccount.zip,
      prefecture: userAccount.prefecture,
      city: userAccount.city,
      address1: userAccount.address1,
    }),
  };
}

// 利用者のアカウント情報を取得する
export type GetUserAccountReturnType = Awaited<
  ReturnType<typeof getUserAccount>
>;
