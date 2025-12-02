import { getMerchantBalance } from "@/core/lib/coupon-system/services/merchant";

/**
 * カードトークンを元にカード残高を取得する。
 */
export async function getUserAccountCardBalance(props: {
  cardToken: string;
}) {
  // カード残高を取得する
  const balance = await getMerchantBalance({
    type: "valuegateway",
    cardToken: props.cardToken,
  });

  return balance;
}
