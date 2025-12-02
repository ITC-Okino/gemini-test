import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import type { PageSizeEnum } from "@/core/types/data-table";
import { notFound } from "next/navigation";
import PointRewardHistoryList from "../../../_components/point-reward-product-history-list";
import PointRewardTab from "../../../_components/point-reward-tab";
import { getPointReward } from "../../../_service/get-point-reward";
import { listPointRewardProductHistory } from "../../../_service/list-point-reward-product-history";

type Props = {
  params: Promise<{
    pointRewardId: string;
  }>;
  searchParams: Promise<{
    page?: string;
    pageSize?: string;
    search?: string;
    unshipped?: string;
  }>;
};

/**
 * [概要]
 * ポイント交換商品申し込み履歴一覧ページ
 * ポイント交換商品種別が商品の場合のみ表示。発送履歴が表示される。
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

  // ユーザーの編集権限チェック（自治体管理者、または、その上位権限を持つユーザーのみ）
  const canMutate = checkUserAccess("provider", {
    role: "ADMIN",
    user,
    returnType: "boolean",
  });

  // ポイント交換商品の取得
  const pointReward = await getPointReward(params.pointRewardId);
  if (!pointReward) {
    return notFound();
  }

  // ポイント交換商品申し込み履歴の一覧を取得
  const pointRewardHistory = await listPointRewardProductHistory({
    pointRewardId: params.pointRewardId,
    page: Number(searchParams.page ?? 0),
    pageSize: Number(searchParams.pageSize ?? 10) as PageSizeEnum,
    filter: {
      search: searchParams.search,
      unshipped: searchParams.unshipped === "true",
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
      <PointRewardHistoryList
        data={pointRewardHistory.history}
        totalCount={pointRewardHistory.count}
        readonly={!canMutate}
      />
    </DashboardShell>
  );
}
