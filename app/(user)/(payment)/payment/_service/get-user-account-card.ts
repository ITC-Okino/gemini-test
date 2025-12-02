import { checkUserWithAccount } from "@/app/(user)/_service/provider/check-user-with-account.ts";
import { db, userAccountCards } from "@/db";
import { eq } from "drizzle-orm";

/**
 * 自身のカード情報を取得する
 */
export async function getUserAccountCard() {
  const user = await checkUserWithAccount();

  const [result] = await db
    .select({
      cardNo: userAccountCards.cardNo,
      pinCode: userAccountCards.pinCode,
    })
    .from(userAccountCards)
    .where(eq(userAccountCards.userAccountId, user.userAccount.id))
    .limit(1);

  if (!result) {
    throw new Error("カード情報が存在しません。");
  }

  return result;
}

// 戻り値の型
export type GetUserAccountCardReturnType = Awaited<
  ReturnType<typeof getUserAccountCard>
>;
