import { isInactivePaymentOrder } from "@/app/_utils/payment/is-inactive-payment-order";
import { NotFoundError } from "@/core/lib/exceptions";
import { redirect } from "next/navigation";
import { getPaymentOrder } from "./get-payment-order";

/**
 * 有効な PaymentOrder を取得し、有効でない場合はリダイレクトする
 */
export async function getActivePaymentWithRedirect(props: {
  paymentOrderId: string;
}) {
  const result = await getPaymentOrder({
    paymentOrderId: props.paymentOrderId,
  });

  if (!result.data) {
    throw new NotFoundError("Payment order not found");
  }

  if (isInactivePaymentOrder(result)) {
    return redirect("/payment/pay/inactive");
  }

  return result.data;
}
