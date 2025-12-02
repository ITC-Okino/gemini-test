import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import ContentsProcessCategorySort from "../_components/contents-process-category-sort";
import { listContentsProcessCategories } from "../_service/list-contents-process-categories";

/**
 * [概要]
 * 手続きカテゴリの並び替えページ
 */
export default async function Page() {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（自治体担当者、または、その上位権限を持つユーザーのみ）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  const categoryList = await listContentsProcessCategories({});

  return (
    <DashboardShell>
      <DashboardHeader backToPrev={true} heading={"手続きカテゴリ"} />
      {/* カテゴリ一覧 */}
      <ContentsProcessCategorySort data={categoryList} />
    </DashboardShell>
  );
}
