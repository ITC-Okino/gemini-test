import SettlementList from "@/app/_components/settlement/settlement-list";
import SettlementPeriodFilter from "@/app/_components/settlement/settlement-period-filter";
import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { toArray } from "@/core/lib/utils";
import type { PageSizeEnum } from "@/core/types/data-table";
import type { PaymentSettlementStatusType } from "@/db/schema/payment-settlement.enum";
import { listPaymentPeriodicMerchantSettlement } from "./_service/list-settlements";

type Props = {
  searchParams: Promise<{
    year?: number;
    month?: number;
    page?: string;
    pageSize?: string;
    search?: string;
    status?: PaymentSettlementStatusType[];
  }>;
  params: Promise<{
    merchantId: string;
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
  const searchParams = await props.searchParams;
  const params = await props.params;
  const { merchantId } = params;

  // 精算一覧を取得
  const { settlements, count, oldestPeriodFrom } =
    await listPaymentPeriodicMerchantSettlement({
      merchantId,
      page: Number(searchParams.page ?? 0),
      pageSize: Number(searchParams.pageSize ?? 10) as PageSizeEnum,
      filter: {
        year: searchParams.year,
        month: searchParams.month,
        status: toArray(searchParams.status),
      },
    });

  return (
    <DashboardShell>
      <DashboardHeader heading={"精算管理"} />

      {/* フィルター */}
      <SettlementPeriodFilter
        oldestPeriodFrom={oldestPeriodFrom}
        selectedPeriod={{
          year: searchParams.year,
          month: searchParams.month,
        }}
      />

      {/* 精算一覧 */}
      <SettlementList
        data={settlements}
        merchantId={merchantId}
        totalCount={count}
      />
    </DashboardShell>
  );
}
