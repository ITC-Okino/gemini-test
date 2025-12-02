import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { Button } from "@/core/components/ui/button";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { toArray } from "@/core/lib/utils";
import { isOdakyuOneOPGiftEnabled } from "@/core/lib/utils/process";
import type { PageSizeEnum } from "@/core/types/data-table";
import { Plus } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import OPGiftRewardList from "./_components/op-gift-reward-list";
import { listOPGiftRewards } from "./_service/list-op-gift-rewards";

type Props = {
  searchParams: Promise<{
    page?: string;
    pageSize?: string;
    search?: string;
    status?: string | string[];
  }>;
};

/**
 * [概要]
 * 小田急ポイント交換商品一覧ページ
 */
export default async function OPGiftRewardListPage(props: Props) {
  // OPギフト機能が有効でない場合は404を返す
  if (!isOdakyuOneOPGiftEnabled) {
    notFound();
  }

  const searchParams = await props.searchParams;
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（自治体担当者、または、その上位権限を持つユーザーのみ）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  // 作成権限があるか（自治体管理者のみが商品を作成できる）
  const canCreate = checkUserAccess("provider", {
    role: "ADMIN",
    user,
    returnType: "boolean",
  });

  // OPギフト商品の一覧を取得
  const opGiftRewards = await listOPGiftRewards({
    page: Number(searchParams.page ?? 0),
    pageSize: Number(searchParams.pageSize ?? 10) as PageSizeEnum,
    filter: {
      search: searchParams.search,
      status: toArray(searchParams.status),
    },
  });

  return (
    <DashboardShell>
      <DashboardHeader heading="小田急ポイント交換" />

      {/* 新規登録ボタン */}
      {canCreate ? (
        <div className="flex justify-end">
          <Link href="./op-gift/new" prefetch={false}>
            <Button>
              <Plus className="mr-2 size-4" />
              新規登録
            </Button>
          </Link>
        </div>
      ) : null}

      {/* OPギフト商品一覧 */}
      <OPGiftRewardList
        data={opGiftRewards.opGiftRewards}
        totalCount={opGiftRewards.count}
      />
    </DashboardShell>
  );
}
