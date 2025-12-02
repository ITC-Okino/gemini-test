import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { isOdakyuOneOPGiftEnabled } from "@/core/lib/utils/process";
import type { PageSizeEnum } from "@/core/types/data-table";
import { notFound } from "next/navigation";
import OPGiftRewardTab from "../_components/op-gift-reward-tab";
import { getOPGiftReward } from "../_service/get-op-gift-reward";
import OPGiftApplicationList from "./_components/op-gift-application-list";
import { listOPGiftApplications } from "./_service/list-op-gift-applications";

type Props = {
  params: Promise<{ pointRewardId: string }>;
  searchParams: Promise<{
    page?: string;
    pageSize?: string;
    search?: string;
  }>;
};

/**
 * [概要]
 * OPギフト商品の申し込み履歴タブ
 *
 * [詳細]
 * - 申し込んだユーザーの一覧表示
 * - ページネーション
 * - キーワード検索
 *
 * [権限]
 * - 自治体担当者以上
 */
export default async function OPGiftApplicationsPage({
  params,
  searchParams,
}: Props) {
  // OPギフト機能が有効でない場合は404を返す
  if (!isOdakyuOneOPGiftEnabled) {
    notFound();
  }

  const { pointRewardId } = await params;
  const resolvedSearchParams = await searchParams;

  // ユーザー認証・権限チェック
  const user = await checkCurrentUser();
  checkUserAccess("provider", {
    user,
    role: "MEMBER",
  });

  // 商品情報取得
  const reward = await getOPGiftReward(pointRewardId);
  if (!reward) {
    notFound();
  }

  // 申し込み履歴を取得
  const applications = await listOPGiftApplications({
    pointRewardId,
    page: Number(resolvedSearchParams.page ?? 0),
    pageSize: Number(resolvedSearchParams.pageSize ?? 10) as PageSizeEnum,
    filter: {
      search: resolvedSearchParams.search,
    },
  });

  return (
    <DashboardShell>
      <DashboardHeader heading={reward.name} backToPrev />

      {/* タブナビゲーション */}
      <OPGiftRewardTab pointRewardId={pointRewardId} tab="applications" />

      <OPGiftApplicationList
        data={applications.history}
        totalCount={applications.count}
      />
    </DashboardShell>
  );
}
