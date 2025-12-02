import Subheader from "@/app/(store)/store/_components/sub-header";
import DatePeriodFilter, {
  type PeriodType,
} from "@/core/components/date-period-filter";
import { DashboardShell } from "@/core/components/shell";
import { DateTime, dateFormat } from "@/core/lib/date/date";
import Link from "next/link";
import { checkStoreUserAccess } from "../../../(auth)/_services/get-store-user-access";
import { getStorePaymentSummary } from "./_service/get-store-payment-summary";

type Props = {
  params: Promise<{
    storeId: string;
  }>;
  searchParams: Promise<{
    period?: string;
    from?: string;
    to?: string;
    type?: string;
  }>;
};

/**
 * [概要]
 * 店舗情報表示・更新画面
 */
export default async function Page(props: Props) {
  const searchParams = await props.searchParams;
  const { storeId } = await props.params;
  await checkStoreUserAccess(storeId);
  // クエリパラメータから期間を取得
  const period = (searchParams.period as PeriodType) ?? "today";

  // 日本時間の開始時刻（00:00:00）と終了時刻（23:59:59）を設定
  const from = searchParams.from
    ? DateTime.fromMillis(Number(searchParams.from)).startOf("day").toJSDate()
    : DateTime.now().startOf("day").toJSDate();
  const to = searchParams.to
    ? DateTime.fromMillis(Number(searchParams.to)).endOf("day").toJSDate()
    : DateTime.now().endOf("day").toJSDate();

  // 取引集計を取得
  const { result, totalAmount, totalCount } = await getStorePaymentSummary({
    storeId,
    from,
    to,
  });

  return (
    <DashboardShell>
      <Subheader title="取引集計" backButton>
        <div className="py-2">
          <DatePeriodFilter period={period} from={from} to={to} />
        </div>
      </Subheader>

      {/* 結果表示 */}
      <div className="total-result flex flex-col items-center justify-center px-3">
        <p className="font-medium font-sans text-5xl text-success-foreground">
          {totalAmount.toLocaleString()}
          <span className="font-semibold text-2xl"> 円</span>
        </p>
        <p className="mt-2 text-muted-foreground text-sm">
          {dateFormat(from, "yyyy年M月d日")} - {dateFormat(to, "yyyy年M月d日")}
        </p>
        <p className="mt-3 text-sm">取引件数 {totalCount} 件</p>
        {/* 項目単位の集計カード */}
        {result.map((item, index) => {
          const params = new URLSearchParams(searchParams);
          const from = searchParams.from;
          if (from) params.set("from", from);
          const to = searchParams.to;
          if (to) params.set("to", to);

          params.set("types", item.type);
          return (
            <Link
              key={item.title}
              href={`/store/${storeId}/payment/history?${params.toString()}`}
              className={`w-full rounded-lg border border-gray bg-white p-4 ${
                index === 0 ? "mt-7" : "mt-2"
              }`}
            >
              <div className="flex items-center justify-between">
                <p className="font-semibold text-sm">{item.title}</p>
                <p className="font-semibold text-lg">
                  {item.amount.toLocaleString()}
                  <span className="ml-1 font-normal text-xs">円</span>
                </p>
              </div>
              <p className="mt-3 text-right text-muted-foreground text-sm">
                {item.count}件
              </p>
            </Link>
          );
        })}
      </div>
    </DashboardShell>
  );
}
