// Change the dynamic behavior of a layout or page to fully static or fully dynamic.

import Subheader from "@/app/(user)/_components/subheader";
import { DashboardShell } from "@/core/components/shell";
import { YearMonthFilter } from "@/core/components/year-month-filter";
import { DateTime } from "@/core/lib/date";
import { toArray } from "@/core/lib/utils";
import PaymentHistoryList from "./_components/payment-history-list";
import PaymentTypeFilter from "./_components/payment-type-filter";
import {
  type FilterType,
  listPaymentHistories,
} from "./_service/list-payment-histories";

type Props = {
  searchParams: Promise<{
    year?: string;
    month?: string;
    types?: FilterType[] | FilterType;
  }>;
};

/**
 * [概要]
 * 利用履歴一覧
 */
export default async function Page(props: Props) {
  const searchParams = await props.searchParams;

  // 取引種別フィルターの値を配列に変換
  const types = toArray(searchParams.types);

  // 年月フィルターの値を取得
  const year = searchParams.year ? Number(searchParams.year) : undefined;
  const month = searchParams.month ? Number(searchParams.month) : undefined;

  // 取引履歴一覧を取得
  const paymentHistories = await listPaymentHistories({
    filter: {
      year,
      month,
      types,
    },
  });

  // 今日と昨年の年月を取得
  const todayDate = DateTime.now();
  const pastDate = todayDate.minus({ month: 11 });
  return (
    <DashboardShell className="flex flex-grow flex-col items-stretch gap-3 bg-background">
      <Subheader title="利用履歴" backButton className="w-full">
        <div className="flex justify-between gap-2 py-2">
          {/* 年月フィルター */}
          <YearMonthFilter
            className="max-w-[180px]"
            unselectedLabel="最新20件"
            value={{ year, month }}
            range={[
              { year: todayDate.year, month: todayDate.month },
              { year: pastDate.year, month: pastDate.month },
            ]}
          />
          {/* 取引種別フィルター */}
          <PaymentTypeFilter types={types} />
        </div>
      </Subheader>

      <div className="w-full space-y-2 px-4">
        {/* 取引履歴一覧 */}
        <PaymentHistoryList result={paymentHistories} typeFilter={types} />
      </div>
    </DashboardShell>
  );
}
