import { getMerchantStoreOptions } from "@/app/_service/merchant/get-merchant-store-options";
import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkMerchantMutationAccess } from "../../../../_service/get-merchant-access";
import MerchantCouponForm from "../_components/merchant-coupon-form";

type Props = {
  params: Promise<{
    merchantId: string;
  }>;
};

/**
 * クーポン新規作成ページ
 */
export default async function Page(props: Props) {
  const params = await props.params;

  const user = await checkCurrentUser();

  checkMerchantMutationAccess({
    merchantId: params.merchantId,
    user,
    type: "create",
  });

  // 加盟店の店舗一覧を取得
  const storesOptions = await getMerchantStoreOptions(params.merchantId);

  return (
    <DashboardShell>
      <DashboardHeader heading="クーポン新規作成" backToPrev />
      {/* クーポン作成フォーム */}
      <MerchantCouponForm
        mode="create"
        merchantId={params.merchantId}
        merchantStoreOptions={storesOptions}
      />
    </DashboardShell>
  );
}
