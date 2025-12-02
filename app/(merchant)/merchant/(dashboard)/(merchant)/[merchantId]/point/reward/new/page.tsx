import { checkMerchantMutationAccess } from "@/app/(merchant)/merchant/(dashboard)/_service/get-merchant-access";
import { getMerchantStoreOptions } from "@/app/_service/merchant/get-merchant-store-options";
import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { forbidden } from "next/navigation";
import PointRewardForm from "../_components/point-reward-form";

type Props = {
  params: Promise<{
    merchantId: string;
  }>;
};

/**
 * [概要]
 * ポイント交換商品新規登録
 */
export default async function Page(props: Props) {
  const { merchantId } = await props.params;

  const user = await checkCurrentUser();

  // 権限チェック
  checkMerchantMutationAccess({
    merchantId: merchantId,
    user,
    type: "create",
  });

  // 自治体メンバーは新規登録不可
  if (user.providerMember) {
    forbidden();
  }

  const merchantStoreOptions = await getMerchantStoreOptions(merchantId);

  return (
    <DashboardShell>
      <DashboardHeader backToPrev={true} heading={"交換商品新規登録"} />
      {/* ポイント交換商品登録・更新フォーム */}
      <PointRewardForm
        mode="create"
        merchantId={merchantId}
        merchantStoreOptions={merchantStoreOptions}
      />
    </DashboardShell>
  );
}
