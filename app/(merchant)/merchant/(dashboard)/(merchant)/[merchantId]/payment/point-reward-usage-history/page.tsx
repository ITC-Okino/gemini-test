import DatePeriodFilter, {
  type PeriodType,
} from "@/core/components/date-period-filter";
import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { DateTime } from "@/core/lib/date";
import type { PageSizeEnum } from "@/core/types/data-table";
import PaymentHistoryList from "../_components/point-reward-usage-history";
import { listPointRewardUsageHistories } from "../_service/list-merchant-point-reward-usage-histories";
import { CsvDownloadButton } from "./_components/csv-download-button";

type Props = {
  params: Promise<{
    merchantId: string;
  }>;
  searchParams: Promise<{
    search?: string;
    type?: string | string[];
    page?: string;
    pageSize?: string;
    from?: string;
    to?: string;
    period?: string;
  }>;
};

/**
 * [概要]
 * 加盟店：ポイント交換商品利用履歴一覧画面
 */
export default async function Page(props: Props) {
  const params = await props.params;

  const searchParams = await props.searchParams;

  // 日付フィルターのパラメータを取得（デフォルトは今日）
  const defaultPeriod = "today";

  // パラメータを取得
  const { from, to, period } = {
    from: searchParams.from ? new Date(Number(searchParams.from)) : undefined,
    to: searchParams.to ? new Date(Number(searchParams.to)) : undefined,
    period: searchParams.period ?? defaultPeriod,
  };

  // ポイント交換商品利用履歴一覧を取得する
  const pointRewardUsageHistories = await listPointRewardUsageHistories({
    merchantId: params.merchantId,
    filter: {
      search: searchParams.search,
      from: from ?? DateTime.now().startOf("day").toJSDate(),
      to: to ?? DateTime.now().endOf("day").toJSDate(),
    },
    page: Number(searchParams.page ?? 0),
    pageSize: Number(searchParams.pageSize ?? 10) as PageSizeEnum,
  });

  return (
    <DashboardShell>
      <DashboardHeader heading="ポイント交換商品利用履歴" />
      <div className="flex justify-between gap-4">
        <div className="flex items-center gap-4">
          {/* 期間選択 */}
          <DatePeriodFilter
            period={period as PeriodType}
            from={from}
            to={to}
            maxMonths={1}
          />
        </div>
        {/* 全取引一覧データのCSVダウンロード */}
        <CsvDownloadButton merchantId={params.merchantId} />
      </div>
      {/* 一覧表示 */}
      <PaymentHistoryList result={pointRewardUsageHistories} />
    </DashboardShell>
  );
}
