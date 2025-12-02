import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { buttonVariants } from "@/core/components/ui/button";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { toArray } from "@/core/lib/utils/utils";
import type { PageSizeEnum } from "@/core/types/data-table";
import type { CouponStatus, MerchantCouponType } from "@/db/schema/coupon.enum";
import { PlusIcon } from "lucide-react";
import Link from "next/link";
import { getMerchantMutationAccess } from "../../../_service/get-merchant-access";
import MerchantCouponList from "./_components/merchant-coupon-list";
import { listMerchantCoupons } from "./_service/list-merchant-coupons";

type Props = {
  params: Promise<{
    merchantId: string;
  }>;
  searchParams: Promise<{
    search?: string;
    page?: string;
    perPage?: string;
    type?: string | string[];
    status?: string | string[];
  }>;
};

/**
 * クーポン一覧ページコンポーネント
 * - 加盟店管理者権限チェック
 * - クーポン一覧の取得と表示
 * - 新規作成ボタンの表示
 */
export default async function Page(props: Props) {
  const params = await props.params;
  const searchParams = await props.searchParams;

  // ユーザー認証・権限チェック
  const user = await checkCurrentUser();
  checkUserAccess("merchant", {
    role: "ADMIN",
    user,
    merchantId: params.merchantId,
  });

  const canCreate = getMerchantMutationAccess({
    merchantId: params.merchantId,
    user,
    type: "create",
  });

  // クーポン一覧データの取得
  const { coupons, count } = await listMerchantCoupons({
    merchantId: params.merchantId,
    page: Number(searchParams.page ?? 0),
    pageSize: Number(searchParams.perPage ?? 10) as PageSizeEnum,
    filter: {
      // 検索条件
      search: searchParams.search,
      // クーポンタイプ
      type: searchParams.type
        ? (toArray(searchParams.type) as MerchantCouponType[])
        : undefined,
      // クーポンステータス
      status: searchParams.status
        ? (toArray(searchParams.status) as CouponStatus[])
        : undefined,
    },
  });

  return (
    <DashboardShell>
      <DashboardHeader heading="クーポン管理" />
      {canCreate && (
        <div className="flex items-center justify-end">
          {/* 新規追加ボタン */}
          <Link
            className={buttonVariants({})}
            href={"./coupons/new"}
            prefetch={false}
          >
            <PlusIcon className="mr-2 size-4" />
            新規追加
          </Link>
        </div>
      )}

      {/* クーポン一覧 */}
      <MerchantCouponList
        data={coupons}
        totalCount={count}
        merchantId={params.merchantId}
      />
    </DashboardShell>
  );
}
