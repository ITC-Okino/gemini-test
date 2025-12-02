import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import ContentsLocalCategorySort from "../_components/contents-local-category-sort";
import { listContentsLocalCategories } from "../_service/list-contents-local-categories";

/**
 * [概要]
 * 地域情報カテゴリの並び替えページ
 */
export default async function Page() {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（自治体担当者、または、その上位権限を持つユーザーのみ）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  const categoryList = await listContentsLocalCategories({});

  return (
    <DashboardShell>
      <DashboardHeader backToPrev={true} heading={"地域情報カテゴリ"} />
      {/* カテゴリ一覧 */}
      <ContentsLocalCategorySort data={categoryList} />
    </DashboardShell>
  );
}
