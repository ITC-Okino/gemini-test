import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import type { PageSizeEnum } from "@/core/types/data-table";
import ProviderInvalidCardList from "../_components/provider-invalid-card-list";
import { listInvalidCards } from "../_service/list/list-invalid-card";

type Props = {
  searchParams: Promise<{
    page?: string;
    pageSize?: string;
    search?: string;
  }>;
};

/**
 * [概要]
 * 無効カードを一覧で表示する
 */
export default async function CompanyCardInvalidPage(props: Props) {
  const searchParams = await props.searchParams;

  // 自治体の一覧を取得する。
  const { data, count } = await listInvalidCards({
    page: Number(searchParams.page ?? 0),
    pageSize: Number(searchParams.pageSize ?? 10) as PageSizeEnum,
    // 検索のフィルター条件をセット
    filter: searchParams
      ? {
          search: searchParams.search,
        }
      : undefined,
  });

  return (
    <DashboardShell>
      <DashboardHeader backTo={"./"} heading={"無効カード一覧"} />
      <ProviderInvalidCardList data={data} totalCount={count} />
    </DashboardShell>
  );
}
