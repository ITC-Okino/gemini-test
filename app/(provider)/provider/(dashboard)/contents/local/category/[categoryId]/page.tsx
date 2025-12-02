import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import ContentsLocalCategoryForm from "../_components/contents-local-category-form";
import { getContentsLocalCategory } from "../_service/get-contents-local-category";

type Props = {
  params: Promise<{
    categoryId: string;
  }>;
};

/**
 * 地域情報カテゴリ編集画面
 *
 * [概要]
 * 地域情報カテゴリの編集フォームを表示する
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
  const data = await getContentsLocalCategory({
    id: categoryId,
  });

  return (
    <DashboardShell>
      <DashboardHeader heading="地域情報カテゴリ編集" backToPrev={true} />
      {/* 地域情報カテゴリ編集フォーム */}
      <ContentsLocalCategoryForm mode="edit" data={data} />
    </DashboardShell>
  );
}
