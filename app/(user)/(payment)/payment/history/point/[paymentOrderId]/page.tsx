// Change the dynamic behavior of a layout or page to fully static or fully dynamic.

import Subheader from "@/app/(user)/_components/subheader";
import { DashboardShell } from "@/core/components/shell";
import { buttonVariants } from "@/core/components/ui/button";
import Link from "next/link";
import PaymentDetailsCard from "../../../_components/payment-details-card";
import { getPayment } from "../../../_service/get-payment";
import { getHistoryDetailPath } from "../../_components/payment-history-list";

type Props = {
  params: Promise<{
    paymentOrderId: string;
  }>;
};

/**
 * [概要]
 * ポイント利用履歴（獲得・交換）
 */
export default async function Page({ params }: Props) {
  const { paymentOrderId } = await params;

  // 決済情報を取得
  const payment = await getPayment({ paymentOrderId });

  // ポイントインセンティブであるか
  const isPointIncentive =
    payment.type !== "POINT_EVENT" && payment.type !== "POINT_REWARD";

  // 元の決済履歴取引詳細遷移パス
  const referencePaymentPath = getHistoryDetailPath({
    paymentType: payment.type,
    paymentOrderId: paymentOrderId,
    isPointIncentive: false,
  });

  return (
    <DashboardShell className="gap-3">
      <Subheader title="利用履歴" backButton />

      <div className="px-4">
        {/* 決済情報 */}
        <PaymentDetailsCard
          payment={payment}
          isPointIncentive={isPointIncentive}
        />
      </div>

      <div className="flex flex-col gap-6 p-4">
        {isPointIncentive && (
          <Link
            href={referencePaymentPath}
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
