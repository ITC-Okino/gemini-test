import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import type { PageSizeEnum } from "@/core/types/data-table";
import { notFound } from "next/navigation";
import PointRewardNonProductHistoryList from "../../../_components/point-reward-non-product-history-list";
import PointRewardTab from "../../../_components/point-reward-tab";
import { getPointReward } from "../../../_service/get-point-reward";
import { listPointRewardNonProductHistory } from "../../../_service/list-point-reward-non-product-history";

type Props = {
  params: Promise<{
    pointRewardId: string;
  }>;
  searchParams: Promise<{
    page?: string;
    pageSize?: string;
    search?: string;
    unused?: string;
  }>;
};

/**
 * [概要]
 * ポイント交換商品申し込み履歴一覧ページ
 * ポイント交換商品種別が商品以外の場合のみ表示。利用履歴が表示される。
 */
export default async function Page(props: Props) {
  const params = await props.params;
  const searchParams = await props.searchParams;
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（自治体担当者、または、その上位権限を持つユーザーのみ）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  // ポイント交換商品の取得
  const pointReward = await getPointReward(params.pointRewardId);
  if (!pointReward) {
    return notFound();
  }

  // ポイント交換商品申し込み履歴の一覧を取得
  const pointRewardHistory = await listPointRewardNonProductHistory({
    pointRewardId: params.pointRewardId,
    page: Number(searchParams.page ?? 0),
    pageSize: Number(searchParams.pageSize ?? 10) as PageSizeEnum,
    filter: {
      search: searchParams.search,
      unused: searchParams.unused === "true",
    },
  });

  return (
    <DashboardShell>
      <DashboardHeader heading={`${pointReward.name}`} backToPrev />
      {/* タブ切り替え */}
      <PointRewardTab
        tab="history"
        pointRewardId={params.pointRewardId}
        pointRewardCategory={pointReward.category}
      />
      {/* ポイント交換商品申し込み履歴一覧 */}
      <PointRewardNonProductHistoryList
        data={pointRewardHistory.history}
        totalCount={pointRewardHistory.count}
        pointRewardCategory={pointReward.category}
      />
    </DashboardShell>
  );
}
