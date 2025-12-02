import { DashboardShell } from "@/core/components/shell";
import { FrequentlyUsedContentProcessList } from "../../_components/frequently-used-content-process-list";
import HomeTab from "../_components/home-tab";
import { CategorizedContentProcessList } from "./_components/categorized-content-process-list";

/**
 * [概要]
 * 各自治体スーパーアプリのトップページ（手続きタブ）
 */
export default async function Page() {
  return (
    <>
      {/* タブ */}
      <HomeTab tab="process" />

      {/** コンテンツ */}
      <DashboardShell className="gap-5 px-3 pt-4">
        {/* よく利用される手続き */}
        <FrequentlyUsedContentProcessList />

        {/* 記事一覧 */}
        <CategorizedContentProcessList />
      </DashboardShell>
    </>
  );
}
