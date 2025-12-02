import { SettlementAlert } from "@/app/_components/settlement/settlememt-aleart";
import SettlementList from "@/app/_components/settlement/settlement-list";
import SettlementPeriodFilter from "@/app/_components/settlement/settlement-period-filter";
import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { DateTime } from "@/core/lib/date";
import { toArray } from "@/core/lib/utils";
import type { PageSizeEnum } from "@/core/types/data-table";
import type { PaymentSettlementStatusType } from "@/db/schema/payment-settlement.enum";
import { listSettlements } from "./_service/list-settlements";

type Props = {
  searchParams: Promise<{
    year?: number;
    month?: number;
    page?: string;
    pageSize?: string;
    status?: PaymentSettlementStatusType[];
  }>;
};

/**
 * [概要]
 * 精算管理
 *
 * [詳細]
 * - 締め日精算の精算一覧を表示する。
 */
export default async function Page(props: Props) {
  const searchParams = await props.searchParams;

  // 現在の年
  const currentYear = DateTime.now().year;

  // 精算一覧を取得
  const {
    settlements,
    totalCount,
    processingCount,
    failedCount,
    oldestPeriodFrom,
  } = await listSettlements({
    page: Number(searchParams.page ?? 0),
    pageSize: Number(searchParams.pageSize ?? 10) as PageSizeEnum,
    filter: {
      year: searchParams.year ?? currentYear,
      month: searchParams.month,
      status: toArray(searchParams.status),
    },
  });

  // 精算データ再作成・失敗のデータがあるか
  const hasReCreateData = processingCount > 0;
  const hasFailedData = failedCount > 0;

  return (
    <DashboardShell>
      <DashboardHeader heading={"精算管理"} />

      {/* 作成中アラート */}
      {hasReCreateData && <SettlementAlert type="processing" />}

      {/* 作成失敗アラート */}
      {hasFailedData && <SettlementAlert type="failed" />}

      {/* フィルター */}
      <SettlementPeriodFilter
        oldestPeriodFrom={oldestPeriodFrom}
        selectedPeriod={{
          year: searchParams.year,
          month: searchParams.month,
        }}
      />

      {/* 精算一覧 */}
      <SettlementList data={settlements} totalCount={totalCount} />
    </DashboardShell>
  );
}
