import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { buttonVariants } from "@/core/components/ui/button";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import type { PageSizeEnum } from "@/core/types/data-table";
import Link from "next/link";
import { getMerchantMutationAccess } from "../../../_service/get-merchant-access";
import { listMerchantStores } from "../../../_service/list-merchant-stores";
import MerchantStoreList from "./_components/merchant-store-list";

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
 * 店舗一覧画面
 *
 * [詳細]
 * - 加盟店に属する店舗の一覧を表示する。
 * - 利用する加盟店を選択する。
 */
export default async function Page(props: Props) {
  const params = await props.params;
  const searchParams = await props.searchParams;

  const [merchantStores, user] = await Promise.all([
    listMerchantStores({
      filter: {
        search: searchParams.search,
        status: searchParams.active === "true" ? "ACTIVE" : undefined,
      },
      page: Number(searchParams.page ?? 0),
      pageSize: Number(searchParams.pageSize ?? 10) as PageSizeEnum,
      merchantId: params.merchantId,
    }),
    checkCurrentUser(),
  ]);

  const canCreateStore = getMerchantMutationAccess({
    merchantId: params.merchantId,
    user,
    type: "create",
  });

  return (
    <DashboardShell>
      <DashboardHeader heading={"店舗管理"} />
      {/* 新規登録 */}
      {canCreateStore && (
        <div className="flex items-center justify-end">
          <Link
            className={buttonVariants({})}
            href="./stores/new"
            prefetch={false}
          >
            新規登録
          </Link>
        </div>
      )}

      <MerchantStoreList result={merchantStores} />
    </DashboardShell>
  );
}
