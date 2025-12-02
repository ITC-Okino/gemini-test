import Subheader from "@/app/(user)/_components/subheader";
import { redirect } from "next/navigation";
import { getPayment } from "../../../../_service/get-payment";
import { PaymentResultView } from "../../_components/payment-result-view";

type Props = {
  params: Promise<{
    storeId: string;
    paymentOrderId: string;
    result: "success" | "error";
  }>;
};

/**
 * [概要]
 * 支払い結果を表示する
 */
export default async function Page(props: Props) {
  const { storeId, paymentOrderId, result } = await props.params;

  // 決済情報を取得
  const payment = await getPayment({ storeId, paymentOrderId });

  // ステータスに応じて適切なページにリダイレクト
  if (
    (result === "success" && payment.status !== "SUCCESS") ||
    (result === "error" && payment.status !== "FAILED")
  ) {
    const redirectPath = payment.status === "SUCCESS" ? "success" : "error";
    return redirect(
      `/store/${storeId}/payment/pay/${paymentOrderId}/${redirectPath}`,
    );
  }

  return (
    <div className="flex flex-grow flex-col">
      <Subheader
        title={result === "success" ? "決済完了" : "エラー"}
        cancelButton={`/store/${storeId}`}
      />
      <PaymentResultView storeId={storeId} payment={payment} />
    </div>
  );
}
