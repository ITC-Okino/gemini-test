// Change the dynamic behavior of a layout or page to fully static or fully dynamic.

import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import ProviderBulkUploadResultList from "./_components/provider-bulk-upload-result-list";
import ProviderCardStockInfo from "./_components/provider-card-stock-info";
import CardStockPageActions from "./_components/provider-card-stock-page-actions";
import { listBulkUploadResult } from "./_service/list/list-bulk-upload-result";

/**
 * [概要]
 * カード番号管理
 * カードの一括登録、削除、アップロード実績の確認
 */
export default async function CompanyCardStockPage() {
  const results = await listBulkUploadResult();

  return (
    <DashboardShell>
      <DashboardHeader heading={"カード番号管理"} />
      <ProviderCardStockInfo />
      {/* CSVメニュー */}
      <CardStockPageActions />
      {/* アップロード実績の一覧表示 */}
      <ProviderBulkUploadResultList data={results.data} />
    </DashboardShell>
  );
}
