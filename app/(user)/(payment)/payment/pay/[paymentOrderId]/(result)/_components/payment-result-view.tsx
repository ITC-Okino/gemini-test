import { buttonVariants } from "@/core/components/ui/button";
import Link from "next/link";
import PaymentDetailsCard from "../../../../_components/payment-details-card";
import type { GetPaymentReturnType } from "../../../../_service/get-payment";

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

      {payment.status === "SUCCESS" ? (
        <Link
          href="/payment/history"
          className={buttonVariants({
            className: "!bg-background !text-accent-foreground w-full border",
            size: "lg",
          })}
          prefetch={false}
        >
          利用履歴を見る
        </Link>
      ) : null}
    </div>
  );
}
