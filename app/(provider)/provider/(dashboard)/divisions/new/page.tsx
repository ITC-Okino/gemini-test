import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import ProviderDivisionForm from "../_components/provider-division-form";
import { getNextProviderDivisionCustomId } from "../_service/get-next-provider-custom-id";

/**
 * [概要]
 * 部門の新規登録
 */
export default async function Page() {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（スーパーユーザー or 自治体の管理者のみ）
  checkUserAccess("provider", {
    role: "ADMIN",
    user,
  });

  // 部門カスタムIDを取得
  const divisionCustomId = await getNextProviderDivisionCustomId();

  return (
    <DashboardShell>
      <DashboardHeader backToPrev={true} heading={"部門新規登録"} />
      {/* 部門の新規登録フォーム */}
      <ProviderDivisionForm
        mode="create"
        divisionCustomId={divisionCustomId ?? undefined}
      />
    </DashboardShell>
  );
}
