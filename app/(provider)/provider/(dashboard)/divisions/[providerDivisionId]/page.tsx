import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import ProviderDivisionForm from "../_components/provider-division-form";
import { getProviderDivision } from "../_service/get-provider-division";

type Props = {
  params: Promise<{
    providerDivisionId: string;
  }>;
};

/**
 * [概要]
 * 部門の詳細・編集
 */
export default async function Page(props: Props) {
  const { providerDivisionId } = await props.params;
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（スーパーユーザー or 自治体の管理者のみ）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  const canEdit = checkUserAccess("provider", {
    role: "ADMIN",
    user,
    returnType: "boolean",
  });

  const providerDivision = await getProviderDivision({
    providerDivisionId,
  });

  return (
    <DashboardShell>
      <DashboardHeader backToPrev={true} heading={providerDivision.name} />
      {/* 部門の詳細・編集フォーム */}
      <ProviderDivisionForm
        mode="display"
        data={providerDivision}
        readonly={!canEdit}
      />
    </DashboardShell>
  );
}
