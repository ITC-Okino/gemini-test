import { getMerchantStoreOptions } from "@/app/_service/merchant/get-merchant-store-options";
import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { notFound } from "next/navigation";
import { getMerchantMutationAccess } from "../../../../_service/get-merchant-access";
import MerchantCouponForm from "../_components/merchant-coupon-form";
import MerchantCouponTab from "../_components/merchant-coupon-tab";
import ToggleCouponPublishButton from "../_components/toggle-coupon-publish-button";
import { getMerchantCoupon } from "../_service/get-merchant-coupon";

type Props = {
  params: Promise<{
    merchantId: string;
    merchantCouponId: string;
  }>;
};

/**
 * クーポン詳細ページ
 */
export default async function Page(props: Props) {
  const params = await props.params;

  const user = await checkCurrentUser();
  checkUserAccess("merchant", {
    role: "ADMIN",
    user,
    merchantId: params.merchantId,
  });

  // クーポン詳細取得
  const coupon = await getMerchantCoupon({
    merchantId: params.merchantId,
    merchantCouponId: params.merchantCouponId,
  });

  // クーポンが存在しない場合は404エラーを返す
  if (!coupon) {
    notFound();
  }

  // 対象店舗一覧取得
  const merchantStoreOptions = await getMerchantStoreOptions(params.merchantId);

  // 編集権限チェック
  const canEdit = getMerchantMutationAccess({
    merchantId: params.merchantId,
    user,
    type: "edit",
  });

  return (
    <DashboardShell>
      <DashboardHeader heading="クーポン詳細" backToPrev />
      {/* クーポン・履歴切り替えタブ */}
      <MerchantCouponTab
        merchantId={params.merchantId}
        merchantCouponId={params.merchantCouponId}
      />

      {/* クーポン公開・非公開ボタン */}
      <ToggleCouponPublishButton
        merchantId={params.merchantId}
        merchantCouponId={params.merchantCouponId}
        status={coupon.status}
        disabled={!canEdit}
      />
      {/* クーポン情報フォーム */}
      <MerchantCouponForm
        mode="edit"
        data={coupon}
        merchantId={params.merchantId}
        merchantStoreOptions={merchantStoreOptions}
        readOnly={!canEdit}
      />
    </DashboardShell>
  );
}
