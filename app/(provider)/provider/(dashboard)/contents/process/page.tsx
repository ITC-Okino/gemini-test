import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { buttonVariants } from "@/core/components/ui/button";
import { toArray } from "@/core/lib/utils/utils";
import type { PageSizeEnum } from "@/core/types/data-table";
import type { DisplayTarget } from "@/db/schema/contents.enum";
import { Plus } from "lucide-react";
import Link from "next/link";
import ProcessList from "./_components/process-list";
import { listProcess } from "./_service/list-process";
import { listProcessCategories } from "./_service/list-process-categories";

type Props = {
  searchParams: Promise<{
    page?: string;
    pageSize?: string;
    search?: string;
    categoryId?: string | string[];
    displayTarget?: string | string[];
    active?: string;
  }>;
};

/**
 * [概要]
 * 手続き一覧ページ
 */
export default async function Page(props: Props) {
  const searchParams = await props.searchParams;

  // データの取得
  const [{ process, count }, categories] = await Promise.all([
    listProcess({
      page: Number(searchParams.page ?? 0),
      pageSize: Number(searchParams.pageSize ?? 10) as PageSizeEnum,
      filter: {
        search: searchParams.search,
        categoryIds: searchParams.categoryId
          ? toArray(searchParams.categoryId)
          : undefined,
        displayTarget: searchParams.displayTarget
          ? (toArray(searchParams.displayTarget) as DisplayTarget[])
          : undefined,
        active: searchParams.active === "true",
      },
    }),
    listProcessCategories(),
  ]);

  return (
    <DashboardShell>
      <DashboardHeader heading="手続き" />

      <div className="flex items-center justify-end gap-2">
        {/* 新規登録 */}
        <Link
          className={buttonVariants({})}
          href={"./process/new"}
          prefetch={false}
        >
          <Plus className="mr-2 size-4" />
          新規登録
        </Link>
      </div>
      {/* 手続き一覧の表示 */}
      <ProcessList data={process} totalCount={count} categories={categories} />
    </DashboardShell>
  );
}
