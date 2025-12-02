import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import PointRewardUsageHistoryForm from "../../_components/point-reward-usage-history-form";
import { getPointRewardUsageHistory } from "../../_service/get-payment-history";

type Props = {
  params: Promise<{
    merchantId: string;
    paymentId: string;
  }>;
};

/**
 * [概要]
 * ポイント交換商品利用履歴詳細ページ
 */
export default async function PaymentHistoryDetailPage(props: Props) {
  const params = await props.params;

  // ポイント交換商品利用履歴詳細を取得
  const paymentHistory = await getPointRewardUsageHistory({
    merchantId: params.merchantId,
    paymentId: params.paymentId,
  });

  return (
    <DashboardShell>
      <DashboardHeader backToPrev={true} heading="利用履歴詳細" />
      <PointRewardUsageHistoryForm mode="display" data={paymentHistory} />
    </DashboardShell>
  );
}
