import PaymentDetailsCard from "../../../../_components/payment-details-card";
import type { GetPaymentReturnType } from "../../../../_service/get-payment";
import { PaymentResultButtons } from "./payment-result-buttons";

/**
 * [概要]
 * 決済結果を表示するコンポーネント
 */
export async function PaymentResultView({
  payment,
}: { payment: GetPaymentReturnType }) {
  return (
    <div className="flex flex-grow flex-col gap-6 px-6 py-4">
      <PaymentDetailsCard payment={payment} />
      <PaymentResultButtons status={payment.status} />
    </div>
  );
}
