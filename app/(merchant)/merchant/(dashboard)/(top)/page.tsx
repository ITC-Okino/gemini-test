import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { buttonVariants } from "@/core/components/ui/button";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import type { PageSizeEnum } from "@/core/types/data-table";
import Link from "next/link";
import MerchantCsvMenu from "../_components/merchant-csv-menu";
import MerchantList from "../_components/merchant-list";
import { listMerchants } from "../_service/list-merchants";

type Props = {
  searchParams: Promise<{
    search?: string;
    page?: string;
    pageSize?: string;
    active?: string;
  }>;
};

/**
 * [概要]
 * 選択した自治体の加盟店一覧を取得し表示するページ
 */
export default async function Page(props: Props) {
  const searchParams = await props.searchParams;

  // 加盟店一覧の取得（+ 権限チェック）
  const [user, merchants] = await Promise.all([
    checkCurrentUser(),
    listMerchants({
      filter: {
        search: searchParams.search,
        status:
          searchParams.active && searchParams.active === "true"
            ? "ACTIVE"
            : undefined,
      },
      page: Number(searchParams.page ?? 0),
      pageSize: Number(searchParams.pageSize ?? 10) as PageSizeEnum,
    }),
  ]);

  // 変更権限チェック（加盟店管理者のみ可能）
  const canMutate = checkUserAccess("provider", {
    role: "ADMIN",
    user,
    returnType: "boolean",
  });

  return (
    <DashboardShell>
      <DashboardHeader heading={"加盟店管理"} />
      <div className="flex items-center justify-end gap-2">
        {/** CSVアップロード・ダウンロードメニュー */}
        <MerchantCsvMenu />

        {canMutate && (
          <Link
            className={buttonVariants({})}
            href="merchant/new"
            prefetch={false}
          >
            新規登録
          </Link>
        )}
      </div>
      {/** 一覧表示 */}
      <MerchantList result={merchants} />
    </DashboardShell>
  );
}
