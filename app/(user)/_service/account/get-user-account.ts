import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { trimLeftZero } from "@/core/lib/utils/string";
import { db } from "@/db";
import { userAccounts, users } from "@/db";
import { eq } from "drizzle-orm";

/**
 * 利用者のアカウント情報を取得する
 */
export async function getUserAccount() {
  const user = await checkCurrentUser();

  // 利用者の個人情報を取得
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
      email: users.email,
      status: userAccounts.status,
      cancelScheduledDate: userAccounts.cancelScheduledDate,
    })
    .from(userAccounts)
    .innerJoin(users, eq(users.id, userAccounts.userId))
    .where(eq(userAccounts.userId, user?.id));

  if (!userAccount) {
    throw new Error("User account not found");
  }

  return {
    id: userAccount.id,
    email: userAccount.email,
    name: userAccount.name,
    kana: userAccount.kana,
    address: {
      zip: userAccount.zip,
      prefecture: userAccount.prefecture,
      city: userAccount.city,
      address1: userAccount.address1,
    },
    tel: userAccount.tel,
    dateOfBirth: {
      year: trimLeftZero(userAccount.dateOfBirth?.substring(0, 4)),
      month: trimLeftZero(userAccount.dateOfBirth?.substring(4, 6)),
      day: trimLeftZero(userAccount.dateOfBirth?.substring(6)),
    },
    gender: userAccount.gender,
  };
}

// 利用者のアカウント情報を取得する
export type GetUserAccountReturnType = Awaited<
  ReturnType<typeof getUserAccount>
>;
