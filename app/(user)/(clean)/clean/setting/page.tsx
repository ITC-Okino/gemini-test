import { siteConfig } from "@/app/_config/site-config";
import { notFound } from "next/navigation";
import Subheader from "../../../_components/subheader";
import { CleanAreaSelector } from "../_components/clean-area-selector";

/**
 * [概要]
 * ゴミカレンダーエリア設定ページ
 *
 * [詳細]
 * - ゴミカレンダー表示エリア選択
 */
export default async function Page() {
  if (!siteConfig.provider.cleanCalender) {
    return notFound();
  }

  return (
    <div className="flex flex-grow flex-col">
      <Subheader title="ゴミカレンダー" backButton="/home" />

      <div className="mb-3 flex flex-grow flex-col justify-between gap-3 p-4">
        <CleanAreaSelector />
      </div>
    </div>
  );
}
