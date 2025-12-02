import { db, userAccountCards } from "@/db";
import { eq } from "drizzle-orm/expressions";
import { getUserWithAccount } from "../provider/get-user-with-account";

/**
 * [概要]
 * 利用者のカード情報を取得する
 *
 * [詳細]
 * 指定された自治体のユーザーのカード情報を取得する
 *
 */
export async function getUserAccountCard() {
  const user = await getUserWithAccount();
  if (!user || !user.userAccount) {
    return null;
  }

  const [userAccountCard] = await db
    .select({
      id: userAccountCards.id,
      cardNo: userAccountCards.cardNo,
    })
    .from(userAccountCards)
    .where(eq(userAccountCards.userAccountId, user.userAccount.id))
    .limit(1);

  return userAccountCard;
}
