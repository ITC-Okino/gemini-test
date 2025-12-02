import DatePeriodFilter, {
  type PeriodType,
} from "@/core/components/date-period-filter";
import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/core/components/ui/card";
import { DateTime } from "@/core/lib/date";
import type { PageSizeEnum } from "@/core/types/data-table";
import { CsvDownloadButton } from "./_components/csv-download-button";
import PointIssuanceSummaryList from "./_components/point-issuance-summary-list";
import type { PointIssuanceSummaryTabValue } from "./_components/point-issuance-summary-tab";
import PointIssuanceSummaryTab from "./_components/point-issuance-summary-tab";
import { getPointIssuanceSummary } from "./_service/get-point-issuance-summary";

type Props = {
  searchParams: Promise<{
    tab?: PointIssuanceSummaryTabValue;
    // キーワード検索
    search?: string;
    // ポイントイベント開催期間フィルター
    period?: PeriodType;
    from?: string;
    to?: string;
    // ページネーション
    page?: string;
    pageSize?: PageSizeEnum;
  }>;
};

/**
 * [概要]
 * ポイント発行集計（イベント別）
 */
export default async function Page(props: Props) {
  const searchParams = await props.searchParams;

  // 日付フィルターのパラメータ（デフォルトは今月）
  const defaultPeriod = "thisMonth";

  // パラメータを取得
  const { from, to, period } = {
    from:
      searchParams.from && !Number.isNaN(Number(searchParams.from))
        ? DateTime.fromMillis(Number(searchParams.from)).toJSDate()
        : undefined,
    to:
      searchParams.to && !Number.isNaN(Number(searchParams.to))
        ? DateTime.fromMillis(Number(searchParams.to)).toJSDate()
        : undefined,
    period: searchParams.period ?? defaultPeriod,
  };

  // 集計を取得
  const pointIssuanceSummary = await getPointIssuanceSummary({
    page: Number(searchParams.page ?? 0),
    pageSize: Number(searchParams.pageSize ?? 10) as PageSizeEnum,
    filter: {
      from: from ?? DateTime.now().startOf("month").toJSDate(),
      to: to ?? DateTime.now().endOf("month").toJSDate(),
      search: searchParams.search,
    },
  });

  return (
    <DashboardShell>
      <DashboardHeader heading={"ポイント発行集計"} />

      {/* タブ */}
      <PointIssuanceSummaryTab tab="event" />

      {/* フィルター */}
      <div className="flex flex-col">
        <div className="flex flex-row items-center justify-between">
          {/* 期間フィルター */}
          <DatePeriodFilter from={from} to={to} period={period} maxMonths={1} />

          {/* CSVダウンロード */}
          <div className="flex justify-end">
            <CsvDownloadButton tab="event" />
          </div>
        </div>
      </div>

      {/* 集計（付与数合計） */}
      <div className="grid gap-4 md:grid-cols-1">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-medium text-base">付与数合計</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-2 font-semibold text-4xl">
              {pointIssuanceSummary.summary.totalIssuance.toLocaleString()}
              <span className="text-2xl">pt</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ポイント発行集計一覧 */}
      <PointIssuanceSummaryList data={pointIssuanceSummary} />
    </DashboardShell>
  );
}
