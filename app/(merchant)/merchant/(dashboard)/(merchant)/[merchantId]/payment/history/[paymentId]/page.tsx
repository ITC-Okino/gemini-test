import PaymentHistoryForm from "@/app/_components/payment/history/payment-history-form";
import { getPaymentHistory } from "@/app/_service/payment/history/get-payment-history";
import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";

type Props = {
  params: Promise<{
    merchantId: string;
    paymentId: string;
  }>;
};

/**
 * [概要]
 * 取引履歴詳細ページ
 */
export default async function PaymentHistoryDetailPage(props: Props) {
  const params = await props.params;
  const user = await checkCurrentUser();
  // 加盟店管理者以上権限かどうか
  checkUserAccess("merchant", {
    role: "ADMIN",
    merchantId: params.merchantId,
    user,
  });

  // 取引履歴詳細を取得
  const paymentHistory = await getPaymentHistory({
    paymentId: params.paymentId,
    merchantId: params.merchantId,
  });

  return (
    <DashboardShell>
      <DashboardHeader backToPrev={true} heading="取引履歴詳細" />
      <PaymentHistoryForm mode="display" data={paymentHistory} />
    </DashboardShell>
  );
}
