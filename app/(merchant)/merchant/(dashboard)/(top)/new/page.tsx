import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import MerchantForm from "../../_components/merchant-form";
import { getNextMerchantCustomId } from "../../_service/get-next-merchant-custom-id";

/**
 * [概要]
 * 加盟店新規登録
 */
export default async function Page() {
  const user = await checkCurrentUser();
  const nextMerchantCustomId = await getNextMerchantCustomId();

  // ユーザーの権限チェック（自治体管理者、または、その上位権限を持つユーザーのみ）
  checkUserAccess("provider", {
    role: "ADMIN",
    user,
  });

  return (
    <DashboardShell>
      <DashboardHeader backToPrev={true} heading={"加盟店新規登録"} />
      {/* 加盟店登録・更新フォーム */}
      <MerchantForm
        mode="create"
        nextMerchantCustomId={nextMerchantCustomId ?? undefined}
      />
    </DashboardShell>
  );
}
