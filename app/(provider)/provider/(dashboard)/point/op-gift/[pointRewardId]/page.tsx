import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { isOdakyuOneOPGiftEnabled } from "@/core/lib/utils/process";
import { notFound } from "next/navigation";
import OPGiftRewardActions from "./_components/op-gift-reward-actions";
import OPGiftRewardDetailForm from "./_components/op-gift-reward-detail-form";
import OPGiftRewardTab from "./_components/op-gift-reward-tab";
import { getOPGiftCardStockSummary } from "./_service/get-op-gift-card-stock-summary";
import { getOPGiftReward } from "./_service/get-op-gift-reward";

type Props = {
  params: Promise<{ pointRewardId: string }>;
};

/**
 * [概要]
 * OPギフト商品詳細ページ
 *
 * [詳細]
 * - 商品詳細の表示・編集
 * - 公開/非公開の切り替え
 * - タブナビゲーション（詳細/申込履歴/コード管理）
 *
 * [権限]
 * - 閲覧: 自治体担当者以上
 * - 編集: 自治体管理者以上
 */
export default async function OPGiftRewardDetailPage({ params }: Props) {
  // OPギフト機能が有効でない場合は404を返す
  if (!isOdakyuOneOPGiftEnabled) {
    notFound();
  }

  const { pointRewardId } = await params;

  // ユーザー認証・権限チェック
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（自治体担当者、または、その上位権限を持つユーザーのみ）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  // ユーザーの編集権限チェック（自治体管理者、または、その上位権限を持つユーザーのみ）
  const canEditAccess = checkUserAccess("provider", {
    role: "ADMIN",
    user,
    returnType: "boolean",
  });

  // 商品情報取得
  const reward = await getOPGiftReward(pointRewardId);
  if (!reward) {
    notFound();
  }

  // 在庫サマリー取得
  const stockSummary = await getOPGiftCardStockSummary(pointRewardId);

  return (
    <DashboardShell>
      <DashboardHeader heading={reward.name} backToPrev />

      {/* タブナビゲーション */}
      <OPGiftRewardTab pointRewardId={pointRewardId} tab="detail" />

      {/* アクションボタン */}
      <OPGiftRewardActions
        reward={reward}
        stockSummary={stockSummary}
        readonly={!canEditAccess}
      />

      {/* 詳細フォーム */}
      <OPGiftRewardDetailForm reward={reward} readOnly={!canEditAccess} />
    </DashboardShell>
  );
}
