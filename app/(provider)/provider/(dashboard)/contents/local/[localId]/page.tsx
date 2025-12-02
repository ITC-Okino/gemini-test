import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import type { Metadata } from "next";
import LocalForm from "../_components/local-form";
import ToggleLocalStatusButton from "../_components/toggle-local-status-button";
import { getLocal } from "../_service/get-local";
import { listLocalCategories } from "../_service/list-local-categories";

export const metadata: Metadata = {
  title: "地域情報更新",
};

type Props = {
  params: Promise<{
    localId: string;
  }>;
};

/**
 * [概要]
 * 地域情報更新ページ
 */
export default async function LocalEditPage({ params }: Props) {
  const { localId } = await params;
  const [local, categories] = await Promise.all([
    getLocal(localId),
    listLocalCategories(),
  ]);

  return (
    <DashboardShell>
      <DashboardHeader heading="地域情報編集" backToPrev />
      {/* 地域情報ステータス変更ボタン */}
      {local.status && (
        <ToggleLocalStatusButton
          id={local.id}
          title={local.title}
          status={local.status}
          disabled={false}
          publicUrl={local.publicUrl}
        />
      )}
      {/* 地域情報編集フォーム */}
      <LocalForm mode="edit" data={local} categories={categories} />
    </DashboardShell>
  );
}
