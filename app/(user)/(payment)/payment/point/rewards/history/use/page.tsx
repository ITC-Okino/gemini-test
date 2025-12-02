import Subheader from "@/app/(user)/_components/subheader";
import EmptyStateAlert from "@/app/_components/empty-state-alert";
import { siteConfig } from "@/app/_config/site-config";
import SearchFilter from "@/core/components/search-filter";
import SelectFilter from "@/core/components/select-filter";
import { DashboardShell } from "@/core/components/shell";
import { placeholders } from "@/core/lib/utils/placeholders";
import { Ticket } from "lucide-react";
import { PointRewardHistoryList } from "../_components/point-reward-history-list";
import { PointRewardHistoryTab } from "../_components/point-reward-history-tab";
import { listPaymentsWithPointReward } from "../_service/list-payments-with-point-reward";

type Props = {
  searchParams: Promise<{
    search?: string;
    sort?: string;
  }>;
};

/**
 * [概要]
 * ポイント交換履歴（つかえるクーポンタブ）ページ
 */
export default async function Page(props: Props) {
  const searchParams = await props.searchParams;

  // ポイント交換履歴一覧を取得
  const payments = await listPaymentsWithPointReward({
    filter: {
      isUsableOnly: true, // つかえるクーポンのみを取得する
      search: searchParams.search,
      sort: searchParams.sort,
    },
  });

  // 並び替えオプション
  const sortOptions = [
    { id: "newest", name: "新着順" },
    { id: "store", name: "使えるお店順" },
    { id: "points-high", name: "ポイントが多い順" },
    { id: "points-low", name: "ポイントが少ない順" },
  ];

  return (
    <DashboardShell className="flex flex-grow flex-col items-stretch gap-2 bg-background">
      <Subheader title="交換履歴" backButton className="relative z-10">
        {/* タブ */}
        <PointRewardHistoryTab tab="use" />
      </Subheader>

      <div className="flex flex-col items-end justify-end gap-4 px-4 sm:flex-row">
        {/* キーワード検索（設定がtrueの場合のみ表示） */}
        {siteConfig.user.pointRewardHistory.searchVisibility && (
          <SearchFilter
            searchParamName="search"
            placeholder={placeholders.keywordSearch}
            defaultValue={searchParams.search ?? ""}
          />
        )}

        {/* 並び替え */}
        <SelectFilter
          label="並び替え"
          labelHidden={true}
          searchParamName="sort"
          placeholder="並び替えを選択"
          selected={searchParams.sort ?? "newest"}
          options={sortOptions}
          allOptionHidden={true}
        />
      </div>

      <div className="px-4 py-1">
        {payments.length > 0 ? (
          <PointRewardHistoryList payments={payments} />
        ) : (
          <EmptyStateAlert
            title="つかえるクーポンがありません"
            icon={<Ticket className="size-16 text-border" />}
            className="gap-3 text-muted-foreground"
          />
        )}
      </div>
    </DashboardShell>
  );
}
