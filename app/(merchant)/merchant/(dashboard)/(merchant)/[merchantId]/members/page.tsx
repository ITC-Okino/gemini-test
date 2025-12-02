import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { buttonVariants } from "@/core/components/ui/button";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import type { PageSizeEnum } from "@/core/types/data-table";
import Link from "next/link";
import { getMerchantMutationAccess } from "../../../_service/get-merchant-access";
import MerchantMemberList from "./_components/merchant-member-list";
import { listMerchantMembers } from "./_service/list-merchant-members";

type Props = {
  params: Promise<{
    merchantId: string;
  }>;
  searchParams: Promise<{
    search?: string;
    page?: string;
    pageSize?: string;
    active?: "true" | "false";
  }>;
};

/**
 * [概要]
 * 加盟店管理者一覧
 *
 * [詳細]
 * - 加盟店管理者一覧を表示する。
 */
export default async function Page(props: Props) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const merchantId = params.merchantId;

  const [members, user] = await Promise.all([
    // 加盟店メンバー一覧を取得する
    listMerchantMembers({
      merchantId,
      filter: {
        search: searchParams.search,
        status: searchParams.active === "true" ? "ACTIVE" : undefined,
      },
      page: Number(searchParams.page ?? 0),
      pageSize: Number(searchParams.pageSize ?? 10) as PageSizeEnum,
    }),
    // ユーザー情報を取得する
    checkCurrentUser(),
  ]);

  const canCreate = getMerchantMutationAccess({
    merchantId,
    user,
    type: "create",
  });

  return (
    <DashboardShell>
      <DashboardHeader backToPrev={true} heading={"メンバー"} />
      {canCreate && (
        <div className="flex items-center justify-end">
          {/* 新規追加ボタン */}
          <Link
            className={buttonVariants({})}
            href={"./members/new"}
            prefetch={false}
          >
            新規追加
          </Link>
        </div>
      )}
      {/* 加盟店メンバーの一覧 */}
      <MerchantMemberList result={members} merchantId={params.merchantId} />
    </DashboardShell>
  );
}
