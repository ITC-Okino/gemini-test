import { getCardBalance } from "@/core/lib/coupon-system/services/card";
import { getUserAccountCard } from "../../(payment)/payment/_service/get-user-account-card";

/**
 * カード情報と残高を取得する。
 */
export async function getUserAccountCardWithBalance() {
  const card = await getUserAccountCard();

  const balance = await getCardBalance({
    type: "valuecard",
    cardNo: card.cardNo,
    pinCode: card.pinCode,
  });

  return { ...card, balance };
}

/**
 * カード情報と残高の取得結果。
 */
export type UserAccountCardWithBalanceResult = Awaited<
  ReturnType<typeof getUserAccountCardWithBalance>
>;
