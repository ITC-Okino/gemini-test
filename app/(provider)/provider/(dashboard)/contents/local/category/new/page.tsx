import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import ContentsLocalCategoryForm from "../_components/contents-local-category-form";

/**
 * [概要]
 * 地域情報カテゴリ新規登録
 */
export default async function Page() {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（自治体担当者、または、その上位権限を持つユーザーのみ）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  return (
    <DashboardShell>
      <DashboardHeader backToPrev={true} heading={"地域情報カテゴリ新規登録"} />
      {/* 地域情報カテゴリ登録フォーム */}
      <ContentsLocalCategoryForm mode="create" />
    </DashboardShell>
  );
}
