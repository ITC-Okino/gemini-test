import { getPayment } from "@/app/(user)/(payment)/payment/_service/get-payment";
import Subheader from "@/app/(user)/_components/subheader";
import { redirect } from "next/navigation";
import { PaymentResultView } from "./_components/payment-result-view";

type Props = {
  params: Promise<{
    paymentOrderId: string;
    result: "success" | "error";
  }>;
};

/**
 * [概要]
 * 支払い結果を表示する
 */
export default async function Page(props: Props) {
  const { paymentOrderId, result } = await props.params;

  // 決済情報を取得
  const payment = await getPayment({ paymentOrderId });

  // ステータスに応じて適切なページにリダイレクト
  if (
    (result === "success" && payment.status !== "SUCCESS") ||
    (result === "error" && payment.status !== "FAILED")
  ) {
    const redirectPath = payment.status === "SUCCESS" ? "success" : "error";
    return redirect(
      `/payment/point/event/result/${paymentOrderId}/${redirectPath}`,
    );
  }

  return (
    <div className="flex flex-grow flex-col">
      <Subheader
        title={result === "success" ? "ポイント獲得" : "エラー"}
        cancelButton="/home" // 直リンクの可能性も考慮して /payment/point ではなく /home にリダイレクト
      />
      <PaymentResultView payment={payment} />
    </div>
  );
}
