import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import LocalForm from "../_components/local-form";
import { listLocalCategories } from "../_service/list-local-categories";

/**
 * [概要]
 * 地域情報新規登録ページ
 */
export default async function LocalNewPage() {
  const categories = await listLocalCategories();

  return (
    <DashboardShell>
      <DashboardHeader heading="地域情報新規登録" backToPrev />
      {/* 地域情報編集フォーム */}
      <LocalForm mode="create" categories={categories} />
    </DashboardShell>
  );
}
