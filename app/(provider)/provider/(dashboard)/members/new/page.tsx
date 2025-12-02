import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import ProviderMemberForm from "../_components/provider-member-form";

/**
 * [概要]
 * メンバー登録
 */
export default async function Page() {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（自治体管理者、または、その上位権限を持つユーザーのみ）
  checkUserAccess("provider", {
    role: "ADMIN",
    user,
  });

  return (
    <DashboardShell>
      <DashboardHeader backToPrev={true} heading={"メンバー登録"} />
      {/* メンバー登録・更新フォーム */}
      <ProviderMemberForm mode="create" self={false} />
    </DashboardShell>
  );
}
