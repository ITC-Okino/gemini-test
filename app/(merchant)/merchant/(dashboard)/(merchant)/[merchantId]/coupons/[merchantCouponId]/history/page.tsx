import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import type { PageSizeEnum } from "@/core/types/data-table";
import { notFound } from "next/navigation";
import MerchantCouponTab from "../../_components/merchant-coupon-tab";
import { getMerchantCoupon } from "../../_service/get-merchant-coupon";
import { listMerchantCouponUsage } from "../../_service/list-merchant-coupon-usage";
import MerchantCouponUsageList from "./_components/merchant-coupon-usage-list";

type Props = {
  params: {
    merchantId: string;
    merchantCouponId: string;
  };
  searchParams: Promise<{
    page?: string;
    pageSize?: string;
    search?: string;
  }>;
};

/**
 * [概要]
 * クーポン利用履歴一覧ページ
 */
export default async function Page(props: Props) {
  const searchParams = await props.searchParams;
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（加盟店の管理者のみ）
  checkUserAccess("merchant", {
    role: "ADMIN",
    user,
    merchantId: props.params.merchantId,
  });

  // クーポンの取得
  const coupon = await getMerchantCoupon({
    merchantId: props.params.merchantId,
    merchantCouponId: props.params.merchantCouponId,
  });
  if (!coupon) {
    return notFound();
  }

  // クーポン利用履歴一覧を取得
  const couponUsage = await listMerchantCouponUsage({
    merchantId: props.params.merchantId,
    merchantCouponId: props.params.merchantCouponId,
    page: Number(searchParams.page ?? 0),
    pageSize: Number(searchParams.pageSize ?? 10) as PageSizeEnum,
    filter: {
      search: searchParams.search,
    },
  });

  return (
    <DashboardShell>
      <DashboardHeader heading={"クーポン詳細"} backToPrev />
      {/* タブ切り替え */}
      <MerchantCouponTab
        merchantId={props.params.merchantId}
        merchantCouponId={props.params.merchantCouponId}
      />
      {/* クーポン利用履歴一覧 */}
      <MerchantCouponUsageList
        data={couponUsage.usages}
        totalCount={couponUsage.count}
      />
    </DashboardShell>
  );
}
