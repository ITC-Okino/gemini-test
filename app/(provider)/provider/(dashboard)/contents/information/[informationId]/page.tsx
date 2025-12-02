import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import type { Metadata } from "next";
import InformationForm from "../_components/information-form";
import ToggleInformationStatusButton from "../_components/toggle-information-status-button";
import { getInformation } from "../_service/get-information";

export const metadata: Metadata = {
  title: "お知らせ更新",
};

type Props = {
  params: Promise<{
    informationId: string;
  }>;
};

/**
 * [概要]
 * お知らせ更新ページ
 */
export default async function InformationEditPage({ params }: Props) {
  const { informationId } = await params;
  const information = await getInformation(informationId);

  return (
    <DashboardShell>
      <DashboardHeader heading="お知らせ編集" backToPrev />
      {/* お知らせステータス変更ボタン */}
      {information.status && (
        <ToggleInformationStatusButton
          id={information.id}
          title={information.title}
          status={information.status}
          disabled={false}
          publicUrl={information.publicUrl}
        />
      )}
      {/* お知らせ編集フォーム */}
      <InformationForm mode="edit" data={information} />
    </DashboardShell>
  );
}
