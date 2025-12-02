import { MerchantCsvDownloadButton } from "@/app/(merchant)/merchant/(dashboard)/(merchant)/[merchantId]/payment/history/_components/merchant-csv-download-button";
import PaymentHistoryList from "@/app/_components/payment/history/payment-history-list";
import { getMerchantStoreOptions } from "@/app/_service/merchant/get-merchant-store-options";
import {
  type FilterType,
  listPaymentHistories,
} from "@/app/_service/payment/history/list-payment-histories";
import DatePeriodFilter, {
  type PeriodType,
} from "@/core/components/date-period-filter";
import { DashboardHeader } from "@/core/components/header";
import SelectFilter from "@/core/components/select-filter";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { DateTime } from "@/core/lib/date";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { toArray } from "@/core/lib/utils";
import { placeholders } from "@/core/lib/utils/placeholders";
import type { PageSizeEnum } from "@/core/types/data-table";

type Props = {
  params: Promise<{
    merchantId: string;
  }>;
  searchParams: Promise<{
    search?: string;
    type?: FilterType | FilterType[];
    page?: string;
    pageSize?: string;
    from?: string;
    to?: string;
    period?: string;
    store?: string; // 店舗ID
  }>;
};

/**
 * [概要]
 * 加盟店：取引履歴一覧画面
 */
export default async function Page(props: Props) {
  const user = await checkCurrentUser();
  const params = await props.params;
  const searchParams = await props.searchParams;

  // 加盟店管理者以上権限かどうか
  checkUserAccess("merchant", {
    role: "ADMIN",
    user,
    merchantId: params.merchantId,
  });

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

  // 取引履歴一覧を取得する
  const payments = await listPaymentHistories({
    merchantId: params.merchantId,
    filter: {
      search: searchParams.search,
      type: toArray(searchParams.type),
      from: from ?? DateTime.now().startOf("day").toJSDate(),
      to: to ?? DateTime.now().endOf("day").toJSDate(),
      store: searchParams.store,
    },
    page: Number(searchParams.page ?? 0),
    pageSize: Number(searchParams.pageSize ?? 10) as PageSizeEnum,
  });

  return (
    <DashboardShell>
      <DashboardHeader heading="取引履歴一覧" />
      <div className="flex justify-between gap-4">
        <div className="flex items-center gap-4">
          {/* 期間選択 */}
          <DatePeriodFilter
            period={period as PeriodType}
            from={from}
            to={to}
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
        {/* 全取引一覧データのCSVダウンロード */}
        <MerchantCsvDownloadButton merchantId={params.merchantId} />
      </div>
      {/* 一覧表示 */}
      <PaymentHistoryList result={payments} />
    </DashboardShell>
  );
}
