import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import type { PageSizeEnum } from "@/core/types/data-table";
import { CsvDownloadButton } from "./_components/csv-download-button";
import ProviderMemberList from "./_components/user-account-list";
import { listUserAccounts } from "./_service/list-user-accounts";

type Props = {
  searchParams: Promise<{
    search?: string;
    page?: string;
    pageSize?: string;
    active?: "true" | "false";
  }>;
};

/**
 * [概要]
 * 自治体に所属しているユーザーの一覧を取得するページ
 */
export default async function Page(props: Props) {
  const searchParams = await props.searchParams;

  // ProviderMember 一覧を取得する
  const userAccounts = await listUserAccounts({
    filter: {
      search: searchParams.search,
      status: searchParams.active === "true" ? "ACTIVE" : undefined,
    },
    page: Number(searchParams.page ?? 0),
    pageSize: Number(searchParams.pageSize ?? 10) as PageSizeEnum,
  });

  return (
    <DashboardShell>
      <DashboardHeader heading={"ユーザー管理"} />

      <div className="flex justify-end">
        {/** CSVダウンロード */}
        <CsvDownloadButton />
      </div>

      {/** 一覧表示 */}
      <ProviderMemberList result={userAccounts} />
    </DashboardShell>
  );
}
