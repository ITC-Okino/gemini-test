import PaymentHistoryForm from "@/app/_components/payment/history/payment-history-form";
import { getPaymentHistory } from "@/app/_service/payment/history/get-payment-history";
import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";

type Props = {
  params: Promise<{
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

  // ユーザーの権限チェック（自治体担当者、または、その上位権限を持つユーザーのみ）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  // 取引履歴詳細を取得
  const paymentHistory = await getPaymentHistory({
    paymentId: params.paymentId,
  });

  return (
    <DashboardShell>
      <DashboardHeader backToPrev={true} heading="取引履歴詳細" />
      <PaymentHistoryForm mode="display" data={paymentHistory} />
    </DashboardShell>
  );
}
