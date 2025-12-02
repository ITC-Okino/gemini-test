import getMerchantOptions from "@/app/_service/merchant/get-merchant-options";
import { listProviderDivisions } from "@/app/_service/point/list-provider-divisions";
import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import PointRewardForm from "../_components/point-reward-form";

/**
 * [概要]
 * ポイント交換商品新規登録
 */
export default async function Page() {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（自治体管理者、または、その上位権限を持つユーザーのみ）
  checkUserAccess("provider", {
    role: "ADMIN",
    user,
  });

  const merchantOptions = await getMerchantOptions();

  // 部門の一覧を取得
  const providerDivisions = await listProviderDivisions();

  return (
    <DashboardShell>
      <DashboardHeader backToPrev={true} heading={"ポイント交換商品新規登録"} />
      {/* ポイント交換商品登録フォーム */}
      <PointRewardForm
        mode="create"
        merchantOptions={merchantOptions}
        providerDivisionOptions={providerDivisions}
      />
    </DashboardShell>
  );
}
