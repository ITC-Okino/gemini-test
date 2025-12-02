import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { isSuperUser } from "@/core/lib/role/utils";
import { forbidden } from "next/navigation";
import TransactionForm from "./_components/transaction-form";
import { getTransactionDetail } from "./_service/get-transaction-detail";

// Change the dynamic behavior of a layout or page to fully static or fully dynamic.
type Props = {
  params: Promise<{
    paymentId: string;
  }>;
};

/**
 * [概要]
 * 決済データの詳細表示
 *
 * [詳細]
 * -
 *
 * [補足]
 * -
 */
export default async function Page(props: Props) {
  const params = await props.params;
  const user = await checkCurrentUser();
  // アクセス権のチェック。スーパーユーザーのみ
  if (!isSuperUser(user)) {
    forbidden();
  }
  const data = await getTransactionDetail({
    paymentId: params.paymentId,
  });

  return (
    <DashboardShell>
      <DashboardHeader backToPrev={true} heading="取引情報" />
      <TransactionForm data={data} />
    </DashboardShell>
  );
}
