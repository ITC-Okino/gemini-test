import {
  CustomDateRangePicker,
  PeriodSelect,
  type PeriodType,
} from "@/core/components/date-period-filter";
import { DashboardShell } from "@/core/components/shell";
import { DateTime } from "@/core/lib/date";
import Subheader from "../../../_components/sub-header";
import PointRewardUsageHistoryList from "./_components/point-reward-usage-history-list";
import { listPointRewardUsageHistory } from "./_service/list-point-reward-history";

type Props = {
  searchParams: Promise<{
    from?: string; // 開始日
    to?: string; // 終了日
    period?: PeriodType; // 期間
  }>;
  params: Promise<{
    storeId: string;
  }>;
};

/**
 * [概要]
 * ポイント交換商品利用履歴一覧ページ
 */
export default async function Page(props: Props) {
  const { storeId } = await props.params;
  const searchParams = await props.searchParams;

  // 日付フィルターのパラメータを取得（デフォルトは今日）
  const defaultPeriod = "today";

  // パラメータを取得
  const { from, to, period } = {
    from: searchParams.from
      ? DateTime.fromMillis(Number(searchParams.from)).startOf("day").toJSDate()
      : undefined,
    to: searchParams.to
      ? DateTime.fromMillis(Number(searchParams.to)).endOf("day").toJSDate()
      : undefined,
    period: searchParams.period ?? defaultPeriod,
  };

  // ポイント交換商品利用履歴一覧を取得
  const pointRewardUsageHistoryList = await listPointRewardUsageHistory({
    filter: {
      from: from ?? DateTime.now().startOf("day").toJSDate(),
      to: to ?? DateTime.now().endOf("day").toJSDate(),
    },
    storeId,
  });

  return (
    <DashboardShell className="gap-0">
      <Subheader title="ポイント交換商品利用履歴" backButton>
        <div className="flex flex-col py-4sm:items-center gap-2 py-2">
          <div className="flex w-full justify-between gap-1">
            {/* 期間選択 */}
            <PeriodSelect period={period} selectWidth="sm" />
          </div>

          {/* カスタム期間選択 */}
          <CustomDateRangePicker
            period={period}
            from={from}
            to={to}
            maxMonths={1}
          />
        </div>
      </Subheader>

      <div className="flex flex-col gap-2 px-4 py-3">
        {/* ポイント交換商品利用履歴一覧 */}
        <PointRewardUsageHistoryList
          pointRewardUsageHistoryList={pointRewardUsageHistoryList}
          storeId={storeId}
        />
      </div>
    </DashboardShell>
  );
}
