import { listMerchants } from "@/app/(merchant)/merchant/(dashboard)/_service/list-merchants";
import { siteConfig } from "@/app/_config/site-config";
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
  searchParams: Promise<{
    page?: string;
    pageSize?: string;
    search?: string;
    status?: Exclude<PointEventStatus, "APPROVED" | "DRAFT">;
    sponsor?: string | string[];
  }>;
};

/**
 * [概要]
 * ポイントイベント一覧ページ
 */
export default async function Page(props: Props) {
  const searchParams = await props.searchParams;
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（スーパーユーザー or 自治体の管理者 or 自治体の担当者のみ）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  // NOTE: 自治体担当者は新規登録ボタンを表示しない
  const canMutation = checkUserAccess("provider", {
    role: "ADMIN",
    user,
    returnType: "boolean",
  });

  const sponsorArray = toArray(searchParams.sponsor);
  // sponsorのフィルターに自治体が含まれているか
  const sponsorProvider = sponsorArray.includes("provider");
  // sponsorのフィルターから自治体を除外
  const sponsorMerchantIds = sponsorArray.filter(
    (sponsor) => sponsor !== "provider",
  );

  // ポイントイベントの一覧を取得
  const [pointEvents, merchants] = await Promise.all([
    listPointEvents({
      page: Number(searchParams.page ?? 0),
      pageSize: Number(searchParams.pageSize ?? 10) as PageSizeEnum,
      filter: {
        search: searchParams.search,
        status: toArray(searchParams.status),
        merchantId: sponsorMerchantIds,
        provider: sponsorProvider,
      },
    }),
    listMerchants(),
  ]);

  const merchantOptions = merchants.data.map((merchant) => ({
    id: merchant.id,
    name: merchant.name,
  }));

  return (
    <DashboardShell>
      <DashboardHeader heading="ポイントイベント" />
      {/* 新規登録ボタン */}
      {canMutation ? (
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
        sponsorOptions={[
          { id: "provider", name: siteConfig.provider.name },
          ...merchantOptions,
        ]}
      />
    </DashboardShell>
  );
}
