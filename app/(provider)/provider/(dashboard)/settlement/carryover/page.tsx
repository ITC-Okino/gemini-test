import { PaymentSettlementPeriodDisplay } from "@/app/_components/settlement/payment-settlement-peripd-display";
import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import type { PageSizeEnum } from "@/core/types/data-table";
import PaymentMerchantSettlementCarryoverList from "./_components/payment-merchant-settlement-carryoverL-lst";
import { listPaymentMerchantSettlementCarryovers } from "./_service/list-payment-merchant-settlement-carryovers";

type Props = {
  searchParams: Promise<{
    page?: string;
    pageSize?: string;
    search?: string;
  }>;
};

/**
 * [概要]
 * 精算管理
 *
 * [詳細]
 * - 月単位で精算一覧を表示する。
 */
export default async function Page(props: Props) {
  // ユーザーの権限チェック（自治体管理者のみ）
  const user = await checkCurrentUser();
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  const searchParams = await props.searchParams;

  const { carryoverList, period } =
    await listPaymentMerchantSettlementCarryovers({
      page: Number(searchParams.page ?? 0),
      pageSize: Number(searchParams.pageSize ?? 10) as PageSizeEnum,
      filter: {
        search: searchParams.search,
      },
    });

  return (
    <DashboardShell>
      <DashboardHeader heading={"繰越残高"} />

      {/* ヘッダー */}
      <PaymentSettlementPeriodDisplay
        period={{
          from: period?.from ?? null,
          to: period?.to ?? null,
        }}
      />

      {/* 繰越残高一覧 */}
      <PaymentMerchantSettlementCarryoverList data={carryoverList} />
    </DashboardShell>
  );
}
