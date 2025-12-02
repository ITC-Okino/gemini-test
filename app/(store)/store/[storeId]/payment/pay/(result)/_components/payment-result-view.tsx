import { buttonVariants } from "@/core/components/ui/button";
import Link from "next/link";
import { PaymentDetailsCard } from "../../../_components/payment-details-card";
import type { GetPaymentReturnType } from "../../../_service/get-payment";
import { PaymentResultReceiptMailSender } from "./payment-result-receipt-mail-sender";

/**
 * [概要]
 * 決済結果を表示するコンポーネント
 */
export async function PaymentResultView({
  storeId,
  payment,
}: {
  storeId: string;
  payment: GetPaymentReturnType;
}) {
  return (
    <div className="flex flex-grow flex-col gap-6 p-3">
      <PaymentDetailsCard
        payment={payment}
        subheading="決済がすべて完了しました"
      />

      <div className="flex flex-col gap-6">
        {/** レシートをメール送信 */}
        {payment.status === "SUCCESS" ? (
          <PaymentResultReceiptMailSender
            storeId={storeId}
            paymentId={payment.id}
          />
        ) : null}

        {/** ホームへ戻るボタン */}
        <Link
          href={`/store/${storeId}`}
          className={buttonVariants({
            variant: "outline",
            size: "lg",
          })}
          prefetch={false}
        >
          ホームへ戻る
        </Link>
      </div>
    </div>
  );
}
