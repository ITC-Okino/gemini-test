import { DateRangeFilter } from "@/core/components/date-range-filter";
import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { DateTime } from "@/core/lib/date";
import { isSuperUser } from "@/core/lib/role/utils";
import { toArray } from "@/core/lib/utils";
import type { PageSizeEnum } from "@/core/types/data-table";
import type { PaymentStatus, PaymentType } from "@/db/enum";
import { forbidden } from "next/navigation";
import TransactionList from "./_components/transaction-list";
import { listTransactionStatus } from "./_service/list-transaction-status";

// Change the dynamic behavior of a layout or page to fully static or fully dynamic.
type Props = {
  searchParams: Promise<{
    page?: string;
    pageSize?: string;
    search?: string;
    status?: PaymentStatus | PaymentStatus[];
    type?: PaymentType | PaymentType[];
    unconfirmed?: string; // "true"
    timeout?: string; // "true"
    from?: string;
    to?: string;
  }>;
};

/**
 * [概要]
 * モニタリング用のトランザクションステータス表示
 */
export default async function Page(props: Props) {
  const searchParams = await props.searchParams;
  // 期間の開始日
  const from = searchParams.from
    ? new Date(searchParams.from)
    : // 初期From: 直近1ヶ月の期間の開始日(1ヶ月前の翌日)
      DateTime.now()
        .plus({ month: -1, day: 1 })
        .toJSDate();
  // 期間の終了日
  const to = searchParams.to
    ? new Date(searchParams.to)
    : // 初期To: 当日
      DateTime.now().toJSDate();
  const user = await checkCurrentUser();
  // アクセス権のチェック。スーパーユーザーのみ
  if (!isSuperUser(user)) {
    forbidden();
  }

  const transaction = await listTransactionStatus({
    page: Number(searchParams.page ?? 0),
    pageSize: Number(searchParams.pageSize ?? 10) as PageSizeEnum,
    // 検索のフィルター条件をセット
    filter: searchParams
      ? {
          search: searchParams.search,
          status: searchParams.status ? toArray(searchParams.status) : [],
          type: searchParams.type ? toArray(searchParams.type) : [],
          unconfirmed: searchParams.unconfirmed === "true",
          timeout: searchParams.timeout === "true",
          from,
          to,
        }
      : undefined,
  });
  return (
    <DashboardShell>
      <DashboardHeader heading={"モニタリング"} />
      {/* 年月フィルター */}
      <DateRangeFilter from={from} to={to} />
      {/* 一覧リスト */}
      <TransactionList data={transaction.data} totalCount={transaction.count} />
    </DashboardShell>
  );
}
