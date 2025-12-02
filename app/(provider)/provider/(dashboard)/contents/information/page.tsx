import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { buttonVariants } from "@/core/components/ui/button";
import { toArray } from "@/core/lib/utils/utils";
import type { PageSizeEnum } from "@/core/types/data-table";
import type { DisplayTarget } from "@/db/schema/contents.enum";
import { Plus } from "lucide-react";
import Link from "next/link";
import InformationList from "./_components/information-list";
import { listInformation } from "./_service/list-information";

/**
 * [概要]
 * お知らせ一覧ページ
 */
export default async function Page(props: {
  searchParams: Promise<{
    page?: string;
    pageSize?: string;
    search?: string;
    displayTarget?: string | string[];
    active?: string;
  }>;
}) {
  const searchParams = await props.searchParams;

  // データの取得
  const { information, count } = await listInformation({
    page: Number(searchParams.page ?? 0),
    pageSize: Number(searchParams.pageSize ?? 10) as PageSizeEnum,
    filter: {
      search: searchParams.search,
      displayTarget: searchParams.displayTarget
        ? (toArray(searchParams.displayTarget) as DisplayTarget[])
        : undefined,
      active: searchParams.active === "true",
    },
  });

  return (
    <DashboardShell>
      <DashboardHeader heading="お知らせ" />

      <div className="flex items-center justify-end gap-2">
        {/* 新規登録 */}
        <Link
          className={buttonVariants({})}
          href={"./information/new"}
          prefetch={false}
        >
          <Plus className="mr-2 size-4" />
          新規登録
        </Link>
      </div>
      {/* お知らせ一覧の表示 */}
      <InformationList data={information} totalCount={count} />
    </DashboardShell>
  );
}
