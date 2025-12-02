import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { buttonVariants } from "@/core/components/ui/button";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import Link from "next/link";
import ProviderDivisionList from "./_components/provider-division-list";
import { listProviderDivisions } from "./_service/list-provider-divisions";

type Props = {
  searchParams: Promise<{
    search?: string;
  }>;
};

/**
 * [概要]
 * 自治体に所属しているメンバーの一覧を取得するページ
 */
export default async function Page(props: Props) {
  const searchParams = await props.searchParams;

  const user = await checkCurrentUser();

  // アクセス権限チェック（スーパーユーザー or 自治体の担当者 or 自治体の管理者）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  const canCreate = checkUserAccess("provider", {
    role: "ADMIN",
    user,
    returnType: "boolean",
  });

  // 部門一覧を取得する
  const providerDivisions = await listProviderDivisions({
    filter: {
      search: searchParams.search,
    },
  });

  return (
    <DashboardShell>
      <DashboardHeader heading={"部門管理"} />
      {canCreate && (
        <div className="flex items-center justify-end">
          {/* 新規登録 */}
          <Link
            className={buttonVariants({})}
            href={"./divisions/new"}
            prefetch={false}
          >
            新規登録
          </Link>
        </div>
      )}

      {/** 一覧表示 */}
      <ProviderDivisionList result={providerDivisions} />
    </DashboardShell>
  );
}
