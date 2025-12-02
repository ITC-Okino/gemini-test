import PaymentDetailCard from "@/app/(user)/(payment)/payment/_components/payment-details-card";
import type { GetPaymentReturnType } from "@/app/(user)/(payment)/payment/_service/get-payment";
import { buttonVariants } from "@/core/components/ui/button";
import Link from "next/link";

/**
 * [概要]
 * 決済結果を表示するコンポーネント
 */
export async function PaymentResultView({
  payment,
}: { payment: GetPaymentReturnType }) {
  return (
    <div className="flex flex-grow flex-col gap-6 px-6 py-4">
      <PaymentDetailCard payment={payment} />

      {payment.status === "SUCCESS" ? (
        <Link
          href={
            payment.paymentOrderId
              ? `/payment/point/rewards/history/${payment.paymentOrderId}`
              : "#"
          }
          className={buttonVariants()}
          prefetch={false}
        >
          交換履歴を見る
        </Link>
      ) : null}
    </div>
  );
}
