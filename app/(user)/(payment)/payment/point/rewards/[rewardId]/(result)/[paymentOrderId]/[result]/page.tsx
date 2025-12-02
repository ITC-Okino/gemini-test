import { getPayment } from "@/app/(user)/(payment)/payment/_service/get-payment";
import Subheader from "@/app/(user)/_components/subheader";
import { redirect } from "next/navigation";
import { PaymentResultView } from "../_components/payment-result-view";

type Props = {
  params: Promise<{
    rewardId: string;
    paymentOrderId: string;
    result: "success" | "error";
  }>;
};

/**
 * [概要]
 * 支払い結果を表示する
 */
export default async function Page(props: Props) {
  const { rewardId, paymentOrderId, result } = await props.params;

  // 決済情報を取得
  const payment = await getPayment({ paymentOrderId });

  // ステータスに応じて適切なページにリダイレクト
  if (
    (result === "success" && payment.status !== "SUCCESS") ||
    (result === "error" && payment.status !== "FAILED")
  ) {
    const redirectPath = payment.status === "SUCCESS" ? "success" : "error";
    return redirect(
      `/payment/point/rewards/${rewardId}/${paymentOrderId}/${redirectPath}`,
    );
  }

  return (
    <div className="flex flex-grow flex-col">
      <Subheader
        title={result === "success" ? "ポイント交換手続き完了" : "エラー"}
        cancelButton="/home"
      />
      <PaymentResultView payment={payment} />
    </div>
  );
}
