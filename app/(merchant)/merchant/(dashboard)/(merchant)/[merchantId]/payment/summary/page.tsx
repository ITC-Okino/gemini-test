import PaymentSummaryList from "@/app/_components/payment/summary/payment-summary-list";
import { getMerchantStoreOptions } from "@/app/_service/merchant/get-merchant-store-options";
import { getPaymentSummary } from "@/app/_service/payment/summary/get-payment-summary";
import DatePeriodFilter, {
  type PeriodType,
} from "@/core/components/date-period-filter";
import { DashboardHeader } from "@/core/components/header";
import SelectFilter from "@/core/components/select-filter";
import { DashboardShell } from "@/core/components/shell";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/core/components/ui/card";
import { DateTime } from "@/core/lib/date";
import { placeholders } from "@/core/lib/utils/placeholders";

type Props = {
  params: Promise<{
    merchantId: string;
  }>;
  searchParams: Promise<{
    period?: PeriodType;
    from?: string;
    to?: string;
    store?: string; // 店舗ID
  }>;
};

/**
 * [概要]
 * 取引集計
 *
 * [詳細]
 * - 売上、取引件数を表示する。
 * - 期間、店舗を選択できる。
 */
export default async function TransactionDashboard(props: Props) {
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

  // 店舗一覧を取得
  const stores = await getMerchantStoreOptions(params.merchantId);

  // 決済を取得
  const paymentSummary = await getPaymentSummary({
    merchantId: params.merchantId,
    filter: {
      from: from ?? DateTime.now().startOf("day").toJSDate(),
      to: to ?? DateTime.now().endOf("day").toJSDate(),
      store: searchParams.store,
    },
  });

  return (
    <DashboardShell>
      <DashboardHeader heading={"取引集計"} />

      {/* フィルター */}
      <div className="flex flex-col">
        <div className="flex flex-col sm:flex-row">
          <div className="flex flex-1 flex-col items-start gap-2 sm:flex-row">
            {/* 期間フィルター */}
            <DatePeriodFilter
              from={from}
              to={to}
              period={period}
              maxMonths={1}
            />
            {/* 店舗フィルター */}
            <SelectFilter
              label="店舗"
              searchParamName="store"
              placeholder={placeholders.select}
              options={stores}
            />
          </div>
        </div>
      </div>

      {/* 集計（売上、取引件数） */}
      <div className="grid gap-4 md:grid-cols-2">
        {[
          {
            title: "売上",
            value: paymentSummary.summary.sales.toLocaleString(),
            unit: "円",
          },
          {
            title: "取引件数",
            value: paymentSummary.summary.transactionCount.toLocaleString(),
            unit: "件",
          },
        ].map((item) => (
          <Card key={item.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="font-medium text-sm">
                {item.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="font-bold text-2xl">
                {item.value}
                {item.unit}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 決済種別一覧 */}
      <PaymentSummaryList
        paymentSummary={paymentSummary}
        merchantId={params.merchantId}
      />
    </DashboardShell>
  );
}
