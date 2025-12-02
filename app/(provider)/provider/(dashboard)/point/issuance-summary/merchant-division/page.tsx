import getMerchantOptions from "@/app/_service/merchant/get-merchant-options";
import { listProviderDivisions } from "@/app/_service/point/list-provider-divisions";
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
import { toArray } from "@/core/lib/utils";
import type { PageSizeEnum } from "@/core/types/data-table";
import { CsvDownloadButton } from "../_components/csv-download-button";
import PointIssuanceSummaryByMerchantDivisionList from "../_components/point-issuance-summary-by-merchant-division-list";
import type { PointIssuanceSummaryTabValue } from "../_components/point-issuance-summary-tab";
import PointIssuanceSummaryTab from "../_components/point-issuance-summary-tab";
import { getPointIssuanceSummaryByMerchantDivision } from "../_service/get-point-issuance-summary-by-merchant-division";

type Props = {
  searchParams: Promise<{
    tab?: PointIssuanceSummaryTabValue;
    // キーワード検索
    search?: string;
    // 主催フィルター
    sponsor?: string | string[];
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
 * ポイント発行集計（加盟店・部門別）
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

  // 加盟店と部門の一覧を取得
  const [merchants, providerDivisions] = await Promise.all([
    getMerchantOptions(),
    listProviderDivisions(),
  ]);

  // 主催オプションを作成
  const sponsorOptions = [...providerDivisions, ...merchants];

  // 集計を取得
  const pointIssuanceSummary = await getPointIssuanceSummaryByMerchantDivision({
    page: Number(searchParams.page ?? 0),
    pageSize: Number(searchParams.pageSize ?? 10) as PageSizeEnum,
    filter: {
      from: from ?? DateTime.now().startOf("month").toJSDate(),
      to: to ?? DateTime.now().endOf("month").toJSDate(),
      search: searchParams.search,
      sponsor: searchParams.sponsor ? toArray(searchParams.sponsor) : undefined,
    },
  });

  return (
    <DashboardShell>
      <DashboardHeader heading={"ポイント発行集計"} />

      {/* タブ */}
      <PointIssuanceSummaryTab tab="merchant-division" />

      {/* フィルター */}
      <div className="flex flex-col">
        <div className="flex flex-row items-center justify-between">
          {/* 期間フィルター */}
          <DatePeriodFilter from={from} to={to} period={period} maxMonths={1} />

          {/* CSVダウンロード */}
          <div className="flex justify-end">
            <CsvDownloadButton tab="merchant-division" />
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

      {/* 加盟店・部門別ポイント発行集計一覧 */}
      <PointIssuanceSummaryByMerchantDivisionList
        data={pointIssuanceSummary}
        sponsorOptions={sponsorOptions}
      />
    </DashboardShell>
  );
}
