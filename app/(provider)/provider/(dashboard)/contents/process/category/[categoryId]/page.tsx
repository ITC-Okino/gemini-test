import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import ContentsProcessCategoryForm from "../_components/contents-process-category-form";
import { getContentsProcessCategory } from "../_service/get-contents-process-category";

type Props = {
  params: Promise<{
    categoryId: string;
  }>;
};

/**
 * 手続きカテゴリ編集画面
 *
 * [概要]
 * 手続きカテゴリの編集フォームを表示する
 */
export default async function Page(props: Props) {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（自治体担当者、または、その上位権限を持つユーザーのみ）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  const { categoryId } = await props.params;

  // カテゴリ情報を取得
  const data = await getContentsProcessCategory({
    id: categoryId,
  });

  return (
    <DashboardShell>
      <DashboardHeader heading={data?.name} backToPrev={true} />
      {/* 手続きカテゴリ編集フォーム */}
      <ContentsProcessCategoryForm mode="edit" data={data} />
    </DashboardShell>
  );
}
