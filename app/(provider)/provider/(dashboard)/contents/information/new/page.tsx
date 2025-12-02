import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import InformationForm from "../_components/information-form";

/**
 * [概要]
 * お知らせ新規登録ページ
 */
export default async function InformationNewPage() {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（自治体担当者、または、その上位権限を持つユーザーのみ）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  return (
    <DashboardShell>
      <DashboardHeader heading="お知らせ新規登録" backToPrev />
      {/* お知らせ編集フォーム */}
      <InformationForm mode="create" />
    </DashboardShell>
  );
}
