import type { SessionUser } from "@/core/lib/auth/user/session";
import { getCardBalance } from "@/core/lib/coupon-system/services/card";
import { UnexpectedError } from "@/core/lib/exceptions";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db, userAccountCards } from "@/db";
import { eq } from "drizzle-orm";

/**
 * カード情報と残高を取得する。
 */
export async function getUserAccountCardWithBalance({
  user,
  userAccountId,
}: {
  user: SessionUser;
  userAccountId: string;
}) {
  // ユーザーの権限チェック（自治体メンバー以上のみ
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  // 利用者アカウントに紐づくカード情報を取得
  const [result] = await db
    .select({
      cardNo: userAccountCards.cardNo,
      pinCode: userAccountCards.pinCode,
    })
    .from(userAccountCards)
    .where(eq(userAccountCards.userAccountId, userAccountId))
    .limit(1);

  if (!result) {
    throw new UnexpectedError("カード情報が存在しません。", {
      cause: {
        title: "カード情報が存在しません。",
        additionalData: {
          userAccountId,
        },
      },
    });
  }

  // カードの残高を取得
  const balance = await getCardBalance({
    type: "valuecard",
    cardNo: result.cardNo,
    pinCode: result.pinCode,
  });

  return { ...result, balance };
}
