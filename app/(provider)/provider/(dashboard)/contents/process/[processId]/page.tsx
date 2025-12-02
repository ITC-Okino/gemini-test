import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import type { Metadata } from "next";
import ProcessForm from "../_components/process-form";
import ToggleProcessStatusButton from "../_components/toggle-process-status-button";
import { getProcess } from "../_service/get-process";
import { listProcessCategories } from "../_service/list-process-categories";

export const metadata: Metadata = {
  title: "手続き情報更新",
};

type Props = {
  params: Promise<{
    processId: string;
  }>;
};

/**
 * [概要]
 * 手続き情報更新ページ
 */
export default async function ProcessEditPage({ params }: Props) {
  const { processId } = await params;
  const [process, categories] = await Promise.all([
    getProcess(processId),
    listProcessCategories(),
  ]);

  return (
    <DashboardShell>
      <DashboardHeader heading="手続き情報編集" backToPrev />
      {/* 手続き情報ステータス変更ボタン */}
      {process.status && (
        <ToggleProcessStatusButton
          id={process.id}
          title={process.title}
          status={process.status}
          disabled={false}
          publicUrl={process.publicUrl}
        />
      )}
      {/* 手続き情報編集フォーム */}
      <ProcessForm mode="edit" data={process} categories={categories} />
    </DashboardShell>
  );
}
