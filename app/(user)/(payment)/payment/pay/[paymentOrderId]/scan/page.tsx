import Subheader from "@/app/(user)/_components/subheader";
import { buttonVariants } from "@/core/components/ui/button";
import { isDevelopment } from "@/core/lib/utils/process";
import { QrCode } from "lucide-react";
import Link from "next/link";
import { getActivePaymentWithRedirect } from "../../../_service/get-active-payment-with-redirect";
import PaymentInactiveChecker from "../_components/payment-inactive-checker";
import { DevPaymentMPMEntrySubmitter } from "./_components/dev-payment-mpm-entry-submitter";
import PaymentQrScanner from "./_components/payment-qr-scanner";

type Props = {
  params: {
    paymentOrderId: string;
  };
};

/**
 * [概要]
 * スキャンして支払う
 *
 * [補足]
 * - QRコードリーダーでQRコードを読み取る
 * - QRコードを読み取ったら、支払い金額入力画面を表示し、支払い処理を行う。
 */
export default async function Page(props: Props) {
  const { paymentOrderId } = await props.params;

  // 有効な PaymentOrder を取得し、有効でない場合はリダイレクトする
  const paymentOrder = await getActivePaymentWithRedirect({ paymentOrderId });

  return (
    <div className="flex flex-grow flex-col">
      <Subheader title="スキャン" backButton />

      <div className="bg-background p-2 text-center">
        QRコードを読み取ってください
      </div>

      <div className="relative flex flex-grow flex-col gap-3 bg-black">
        <PaymentQrScanner paymentOrderId={paymentOrderId} />

        <div className="absolute bottom-0 left-0 flex w-full flex-col gap-3 p-3">
          {/** 開発者用ボタン */}
          {isDevelopment ? (
            <DevPaymentMPMEntrySubmitter
              environment={process.env.APP_ENV}
              paymentOrderId={paymentOrderId}
            />
          ) : null}

          {/** バーコードを表示するボタン */}
          <Link
            href={`/payment/pay/${paymentOrderId}`}
            className={buttonVariants({
              className: "mb-3 w-full justify-between",
              size: "lg",
            })}
            prefetch={false}
          >
            <QrCode className="size-4" />
            <span className="flex-grow text-center">バーコードを表示する</span>
          </Link>
        </div>
      </div>

      {/* 30分経過していたら、Inactive画面に遷移する */}
      <PaymentInactiveChecker paymentOrderCreatedAt={paymentOrder.createdAt} />
    </div>
  );
}
