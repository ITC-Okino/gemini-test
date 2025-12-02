import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { Button } from "@/core/components/ui/button";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { toArray } from "@/core/lib/utils";
import type { PageSizeEnum } from "@/core/types/data-table";
import type { PointEventStatus } from "@/db/schema/point.enum";
import { Plus } from "lucide-react";
import Link from "next/link";
import PointEventList from "./_components/point-event-list";
import { listPointEvents } from "./_service/list-point-events";

type Props = {
  params: Promise<{
    merchantId: string;
  }>;
  searchParams: Promise<{
    page?: string;
    pageSize?: string;
    search?: string;
    status?: Exclude<PointEventStatus, "APPROVED">;
  }>;
};

/**
 * [概要]
 * ポイントイベント一覧ページ
 */
export default async function Page(props: Props) {
  const params = await props.params;
  const searchParams = await props.searchParams;

  const user = await checkCurrentUser();

  // ユーザーの権限チェック（スーパーユーザー or 自治体 or 加盟店）
  checkUserAccess("merchant", {
    role: "ADMIN",
    merchantId: params.merchantId,
    user,
  });

  // NOTE: 自治体メンバーは新規登録ボタンを表示しない
  const showCreateButton = !user.providerMember;

  // ポイントイベントの一覧を取得
  const pointEvents = await listPointEvents({
    merchantId: params.merchantId,
    page: Number(searchParams.page ?? 0),
    pageSize: Number(searchParams.pageSize ?? 10) as PageSizeEnum,
    filter: {
      search: searchParams.search,
      status: toArray(searchParams.status),
    },
  });

  return (
    <DashboardShell>
      <DashboardHeader heading="ポイントイベント" />
      {/* 新規登録ボタン */}
      {showCreateButton ? (
        <div className="flex justify-end">
          <Link href="./event/new" prefetch={false}>
            <Button>
              <Plus className="mr-2 size-4" />
              新規登録
            </Button>
          </Link>
        </div>
      ) : null}

      {/* ポイントイベント一覧 */}
      <PointEventList
        data={pointEvents.pointEvents}
        totalCount={pointEvents.count}
      />
    </DashboardShell>
  );
}
