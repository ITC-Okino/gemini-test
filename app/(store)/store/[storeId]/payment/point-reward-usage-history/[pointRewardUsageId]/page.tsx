import Subheader from "@/app/(store)/store/_components/sub-header";
import { DashboardShell } from "@/core/components/shell";
import { BackToListButton } from "./_components/back-to-list-button";
import { PointRewardUsageHistoryDetailsCard } from "./_components/point-reward-usage-hitstory-detail-card";
import { getPointRewardUsageHistory } from "./_service/get-point-reward-usage-history";

type Props = {
  params: Promise<{
    storeId: string;
    pointRewardUsageId: string;
  }>;
};

/**
 * [概要]
 * ポイント交換商品利用履歴詳細ページ
 */
export default async function Page({ params }: Props) {
  const { storeId, pointRewardUsageId } = await params;

  // ポイント交換商品利用履歴を取得
  const payment = await getPointRewardUsageHistory({
    storeId,
    pointRewardUsageId,
  });

  return (
    <DashboardShell>
      <Subheader title="取引履歴" backButton={true} />

      <div className="flex flex-col gap-6 px-3">
        {/* ポイント交換商品利用履歴 */}
        <PointRewardUsageHistoryDetailsCard pointRewardUsageHistory={payment} />

        {/* 一覧へ戻るボタン */}
        <BackToListButton storeId={storeId} />
      </div>
    </DashboardShell>
  );
}
