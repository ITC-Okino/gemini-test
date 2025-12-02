import { getPointEvent } from "@/app/_service/point/get-point-event";
import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import type { PageSizeEnum } from "@/core/types/data-table";
import { notFound } from "next/navigation";
import PointEventHistoryList from "../../_components/point-event-history-list";
import PointEventTab from "../../_components/point-event-tab";
import { listPointEventHistory } from "../../_service/list-point-event-history";

type Props = {
  params: Promise<{
    pointEventId: string;
  }>;
  searchParams: Promise<{
    page?: string;
    pageSize?: string;
    search?: string;
  }>;
};

/**
 * [概要]
 * ポイントイベント履歴一覧ページ
 */
export default async function Page(props: Props) {
  const [params, searchParams, user] = await Promise.all([
    props.params,
    props.searchParams,
    checkCurrentUser(),
  ]);

  // ユーザーの権限チェック（スーパーユーザー or 自治体の担当者のみ）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  // ポイントイベントの取得
  const pointEvent = await getPointEvent({
    pointEventId: params.pointEventId,
  });
  if (!pointEvent) {
    return notFound();
  }

  // ポイントイベントの履歴一覧を取得
  const pointEventHistory = await listPointEventHistory({
    pointEventId: params.pointEventId,
    page: Number(searchParams.page ?? 0),
    pageSize: Number(searchParams.pageSize ?? 10) as PageSizeEnum,
    filter: {
      search: searchParams.search,
    },
  });

  // ページ戻り先のパラメータを作成
  const pageBackToParams = new URLSearchParams();
  pageBackToParams.append("status", "ACTIVE");
  pageBackToParams.append("status", "INACTIVE");

  // ページ戻り先のURLを作成
  const pageBackTo = `/provider/point/event?${pageBackToParams.toString()}`;

  return (
    <DashboardShell>
      <DashboardHeader heading={`${pointEvent.name}`} backTo={pageBackTo} />
      {/* タブ切り替え */}
      <PointEventTab tab="history" pointEventId={params.pointEventId} />
      {/* ポイントイベント履歴一覧 */}
      <PointEventHistoryList
        data={pointEventHistory.history}
        totalCount={pointEventHistory.count}
      />
    </DashboardShell>
  );
}
