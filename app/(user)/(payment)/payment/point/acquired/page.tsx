import { DashboardShell } from "@/core/components/shell";
import { YearMonthFilter } from "@/core/components/year-month-filter";
import { DateTime } from "@/core/lib/date";
import Subheader from "../../../../_components/subheader";
import { getPaymentPointSummary } from "../_service/get-payment-point-summary";
import { createChartOptionsByCategories } from "../_utils/create-chart-config";
import PaymentPointFilterSummary from "./_components/payment-point-filter-summary";

type Props = {
  searchParams: Promise<{
    year?: number; // 表示対象年
  }>;
};

/**
 * [概要]
 * 獲得ポイントの年毎の累計を表示するページ
 *
 * [補足]
 * - 年を選択して表示対象年を変更できる
 */
export default async function Page(props: Props) {
  const searchParams = await props.searchParams;
  const year = Number(searchParams.year) || undefined;

  const summary = await getPaymentPointSummary({ year });

  const isZeroTotal = summary.total === 0;
  const chartOptions = createChartOptionsByCategories(summary.categories, {
    isZeroTotal,
  });

  // 今日とアプリのローンチ年を取得
  const today = DateTime.now();
  const launchYear = DateTime.local(2025);

  return (
    <DashboardShell className="gap-0">
      <Subheader title="獲得ポイント" backButton />

      <div className="flex flex-col overflow-hidden pt-3">
        <div className="flex items-center justify-end gap-2 px-3 text-sm">
          <span>表示対象年</span>
          <YearMonthFilter
            className="max-w-[180px]"
            unselectedLabel="すべて"
            value={{ year }}
            range={[{ year: launchYear.year }, { year: today.year }]}
            replace
          />
        </div>

        {/* 累計獲得ポイント表示コンポーネント */}
        <PaymentPointFilterSummary
          total={summary.total}
          categories={summary.categories}
          chartConfig={chartOptions.config}
          chartCategories={chartOptions.categories}
          isZeroTotal={isZeroTotal}
        />
      </div>
    </DashboardShell>
  );
}
