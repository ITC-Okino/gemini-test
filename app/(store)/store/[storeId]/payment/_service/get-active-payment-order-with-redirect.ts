import { isInactivePaymentOrder } from "@/app/_utils/payment/is-inactive-payment-order";
import { redirect } from "next/navigation";
import { getPaymentOrder } from "./get-payment-order";

/**
 * 有効な PaymentOrder を取得し、有効でない場合はリダイレクトする
 */
export async function getActivePaymentOrderWithRedirect(props: {
  type: "pay" | "charge";
  storeId: string;
  cardToken: string;
}) {
  const result = await getPaymentOrder(props);

  if (isInactivePaymentOrder(result)) {
    return redirect(`/store/${props.storeId}/payment/${props.type}/inactive`);
  }

  return result.data;
}
