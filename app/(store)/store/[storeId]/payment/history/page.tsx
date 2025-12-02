import {
  CustomDateRangePicker,
  PeriodSelect,
  type PeriodType,
} from "@/core/components/date-period-filter";
import { DashboardShell } from "@/core/components/shell";
import { DateTime } from "@/core/lib/date";
import { toArray } from "@/core/lib/utils";
import Subheader from "../../../_components/sub-header";
import PaymentHistoryList from "./_components/payment-history-list";
import PaymentTypeFilter from "./_components/payment-type-filter";
import {
  type FilterType,
  listPaymentHistories,
} from "./_service/list-payment-histories";

type Props = {
  searchParams: Promise<{
    types?: FilterType[] | FilterType; // 取引種別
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
 * 取引履歴一覧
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

  // 取引種別フィルターの値を配列に変換
  const types = toArray(searchParams.types);

  // 取引履歴一覧を取得
  const paymentHistories = await listPaymentHistories({
    filter: {
      types,
      from: from ?? DateTime.now().startOf("day").toJSDate(),
      to: to ?? DateTime.now().endOf("day").toJSDate(),
    },
    storeId,
  });

  return (
    <DashboardShell className="gap-0">
      <Subheader title="取引履歴" backButton>
        <div className="flex flex-col py-4sm:items-center gap-2 py-2">
          <div className="flex w-full justify-between gap-1">
            {/* 期間選択 */}
            <PeriodSelect period={period} selectWidth="sm" />

            {/* 取引種別フィルター */}
            <PaymentTypeFilter types={types} />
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
        {/* 取引履歴一覧 */}
        <PaymentHistoryList result={paymentHistories} storeId={storeId} />
      </div>
    </DashboardShell>
  );
}
