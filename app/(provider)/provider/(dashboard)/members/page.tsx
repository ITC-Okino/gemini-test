import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { buttonVariants } from "@/core/components/ui/button";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import type { PageSizeEnum } from "@/core/types/data-table";
import Link from "next/link";
import ProviderMemberList from "./_components/provider-member-list";
import { listProviderMembers } from "./_service/list-provider-members";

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
 * 自治体に所属しているメンバーの一覧を取得するページ
 */
export default async function Page(props: Props) {
  const searchParams = await props.searchParams;
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（自治体担当者、または、その上位権限を持つユーザーのみ）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  // ユーザーの編集権限チェック（自治体管理者、または、その上位権限を持つユーザーのみ）
  const canMutation = checkUserAccess("provider", {
    role: "ADMIN",
    user,
    returnType: "boolean",
  });

  // ProviderMember 一覧を取得する
  const providers = await listProviderMembers({
    filter: {
      search: searchParams.search,
      status: searchParams.active === "true" ? "ACTIVE" : undefined,
    },
    page: Number(searchParams.page ?? 0),
    pageSize: Number(searchParams.pageSize ?? 10) as PageSizeEnum,
  });

  return (
    <DashboardShell>
      <DashboardHeader heading={"メンバー"} />
      <div className="flex items-center justify-end">
        {/* 新規登録 */}
        {canMutation ? (
          <Link
            className={buttonVariants({})}
            href={"./members/new"}
            prefetch={false}
          >
            新規登録
          </Link>
        ) : null}
      </div>

      {/** 一覧表示 */}
      <ProviderMemberList result={providers} readOnly={!canMutation} />
    </DashboardShell>
  );
}
