"use server";

import { isInactivePaymentOrder } from "@/app/_utils/payment/is-inactive-payment-order";
import { getPaymentOrder } from "./get-payment-order";

/**
 * PaymentOrder が無効化どうかをチェックするサーバーアクション。
 */
export async function isInactivePaymentOrderAction(
  props: Parameters<typeof getPaymentOrder>[0],
) {
  // NOTE: 認証済みユーザーかどうかは getPaymentOrder でチェックしている
  return isInactivePaymentOrder(await getPaymentOrder(props));
}
