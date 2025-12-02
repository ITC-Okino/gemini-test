import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import ContentsProcessCategoryForm from "../_components/contents-process-category-form";

export default async function Page() {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（自治体担当者、または、その上位権限を持つユーザーのみ）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  return (
    <DashboardShell>
      <DashboardHeader backToPrev={true} heading={"手続きカテゴリ新規登録"} />
      {/* 手続きカテゴリ登録フォーム */}
      <ContentsProcessCategoryForm mode="create" />
    </DashboardShell>
  );
}
