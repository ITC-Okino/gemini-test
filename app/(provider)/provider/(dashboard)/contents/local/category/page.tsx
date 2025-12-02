import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { buttonVariants } from "@/core/components/ui/button";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { ArrowUpDown, Plus } from "lucide-react";
import Link from "next/link";
import { ContentsLocalCategoryList } from "./_components/contents-local-category-list";
import { listContentsLocalCategories } from "./_service/list-contents-local-categories";

type Props = {
  searchParams: Promise<{
    search?: string;
  }>;
};

/**
 * [概要]
 * 地域情報カテゴリ一覧ページ
 */
export default async function ContentsLocalCategoryListPage(props: Props) {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（自治体担当者、または、その上位権限を持つユーザーのみ）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  const searchParams = await props.searchParams;

  // 地域情報カテゴリ一覧の取得
  const categories = await listContentsLocalCategories({
    filter: { search: searchParams.search },
  });

  return (
    <DashboardShell>
      <DashboardHeader heading="地域情報カテゴリ" />
      <div className="flex items-center justify-end gap-2">
        {/* 並び替えボタン */}
        <Link
          className={buttonVariants({ variant: "outline" })}
          href={"./category/sort"}
          prefetch={false}
        >
          <ArrowUpDown className="mr-2 size-4" /> 並び替え
        </Link>
        {/* 新規登録 */}
        <Link
          className={buttonVariants({})}
          href={"./category/new"}
          prefetch={false}
        >
          <Plus className="mr-2 size-4" />
          新規登録
        </Link>
      </div>
      {/* カテゴリ一覧の表示 */}
      <ContentsLocalCategoryList data={categories} />
    </DashboardShell>
  );
}
