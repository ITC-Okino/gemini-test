import Subheader from "@/app/(user)/_components/subheader";
import { redirect } from "next/navigation";
import { getPayment } from "../../../../_service/get-payment";
import { PaymentResultView } from "../../_components/payment-result-view";

type Props = {
  params: Promise<{
    storeId: string;
    paymentOrderId: string;
  }>;
};

/**
 * [概要]
 * 支払い結果を表示する
 */
export default async function Page(props: Props) {
  const { storeId, paymentOrderId } = await props.params;

  // 決済情報を取得
  const payment = await getPayment({ storeId, paymentOrderId });

  // ステータスが失敗の場合はエラー画面を表示
  if (payment.status === "SUCCESS") {
    return redirect(
      `/store/${storeId}/payment/charge/${paymentOrderId}/success`,
    );
  }
  if (payment.status !== "FAILED") {
    throw new Error("チャージ結果を表示できません。");
  }

  return (
    <div className="flex flex-grow flex-col">
      <Subheader title="エラー" cancelButton={`/store/${storeId}`} />
      <PaymentResultView storeId={storeId} payment={payment} />
    </div>
  );
}
