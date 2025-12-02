import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import ProcessForm from "../_components/process-form";
import { listProcessCategories } from "../_service/list-process-categories";

/**
 * [概要]
 * 手続き情報新規登録ページ
 */
export default async function ProcessNewPage() {
  const categories = await listProcessCategories();

  return (
    <DashboardShell>
      <DashboardHeader heading="手続き情報新規登録" backToPrev />
      {/* 手続き情報編集フォーム */}
      <ProcessForm mode="create" categories={categories} />
    </DashboardShell>
  );
}
