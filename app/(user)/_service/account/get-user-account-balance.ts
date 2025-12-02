import { getCardBalance } from "@/core/lib/coupon-system/services/card";
import { ForbiddenError } from "@/core/lib/exceptions";
import { db, userAccountCards } from "@/db";
import { and } from "drizzle-orm";
import { eq } from "drizzle-orm/expressions";
import { checkUserWithAccount } from "../provider/check-user-with-account.ts";

/**
 * [概要]
 * バリューカードの残高を取得して返す
 *
 * [詳細]
 * - カード番号とプロバイダーIDを受け取り、残高を照会する
 * - エラー発生時は適切なエラーメッセージを返す
 */
export async function getUserAccountBalance(props: {
  cardNo: string;
}) {
  // アクセス権限チェック（自治体に紐づくユーザーか）
  const user = await checkUserWithAccount();

  const [userAccountCard] = await db
    .select({
      pinCode: userAccountCards.pinCode,
    })
    .from(userAccountCards)
    .where(
      and(
        eq(userAccountCards.cardNo, props.cardNo),
        eq(userAccountCards.userAccountId, user.userAccount.id),
      ),
    );

  if (!userAccountCard) {
    throw new ForbiddenError();
  }

  const balance = await getCardBalance({
    type: "valuecard",
    pinCode: userAccountCard.pinCode,
    cardNo: props.cardNo,
  });

  return balance;
}
