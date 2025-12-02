// Change the dynamic behavior of a layout or page to fully static or fully dynamic.

import Subheader from "@/app/(user)/_components/subheader";
import { DashboardShell } from "@/core/components/shell";
import { buttonVariants } from "@/core/components/ui/button";
import Link from "next/link";
import PaymentDetailsCard from "../../../_components/payment-details-card";
import { getPayment } from "../../../_service/get-payment";

type Props = {
  params: Promise<{
    paymentOrderId: string;
  }>;
};

/**
 * [概要]
 * 返金履歴
 */
export default async function Page({ params }: Props) {
  const { paymentOrderId } = await params;

  // 決済情報を取得
  const payment = await getPayment({ paymentOrderId });

  return (
    <DashboardShell className="gap-3">
      <Subheader title="利用履歴" backButton />

      <div className="px-4">
        {/* 決済情報 */}
        <PaymentDetailsCard payment={payment} />
      </div>

      <div className="flex flex-col gap-6 p-4">
        {payment.referencePayment?.paymentOrderId && (
          <Link
            href={`/payment/history/use/${payment.referencePayment.paymentOrderId}`}
            className={buttonVariants({
              variant: "outline",
              size: "lg",
            })}
            prefetch={false}
          >
            元の利用を確認する
          </Link>
        )}

        <Link
          href={"/payment/history"}
          className={buttonVariants({
            size: "lg",
          })}
          prefetch={false}
        >
          一覧へ戻る
        </Link>
      </div>
    </DashboardShell>
  );
}
