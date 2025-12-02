import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { isOdakyuOneOPGiftEnabled } from "@/core/lib/utils/process";
import { notFound } from "next/navigation";
import OPGiftRewardTab from "../_components/op-gift-reward-tab";
import { getOPGiftReward } from "../_service/get-op-gift-reward";
import OPGiftCardStockCsvActions from "./_components/op-gift-card-stock-csv-actions";
import OPGiftCardStockInfo from "./_components/op-gift-card-stock-info";
import OPGiftCardStockUploadResultList from "./_components/op-gift-card-stock-upload-result-list";
import { listBulkUploadResult } from "./_service/list/list-bulk-upload-result";

type Props = {
  params: Promise<{ pointRewardId: string }>;
};

/**
 * [概要]
 * OPギフトコード管理
 *
 * [詳細]
 * - OPギフトコードの在庫情報表示
 * - CSVによる一括登録・削除
 * - アップロード実績の確認
 *
 * [権限]
 * - 自治体管理者のみアクセス可能
 */
export default async function OPGiftCardStockPage({ params }: Props) {
  // OPギフト機能が有効でない場合は404を返す
  if (!isOdakyuOneOPGiftEnabled) {
    notFound();
  }

  const { pointRewardId } = await params;

  // ユーザー認証・権限チェック
  const user = await checkCurrentUser();
  await checkUserAccess("provider", {
    user,
    role: "ADMIN",
  });

  // 商品情報取得
  const reward = await getOPGiftReward(pointRewardId);
  if (!reward) {
    notFound();
  }

  // アップロード実績を取得
  const results = await listBulkUploadResult({ pointRewardId });

  return (
    <DashboardShell>
      <DashboardHeader heading={reward.name} backToPrev />

      {/* タブナビゲーション */}
      <OPGiftRewardTab pointRewardId={pointRewardId} tab="card-stock" />

      {/* 在庫情報 */}
      <OPGiftCardStockInfo pointRewardId={pointRewardId} />
      {/* CSV操作メニュー（一括登録・削除・サンプルDL） */}
      <OPGiftCardStockCsvActions />
      {/* アップロード実績一覧 */}
      <OPGiftCardStockUploadResultList data={results.data} />
    </DashboardShell>
  );
}
