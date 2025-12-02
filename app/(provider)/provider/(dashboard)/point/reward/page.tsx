import { listMerchants } from "@/app/(merchant)/merchant/(dashboard)/_service/list-merchants";
import { siteConfig } from "@/app/_config/site-config";
import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { Button } from "@/core/components/ui/button";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { toArray } from "@/core/lib/utils";
import type { PageSizeEnum } from "@/core/types/data-table";
import { Plus } from "lucide-react";
import Link from "next/link";
import PointRewardList from "./_components/point-reward-list";
import { listPointRewards } from "./_service/list-point-rewards";

type Props = {
  searchParams: Promise<{
    page?: string;
    pageSize?: string;
    search?: string;
    category?: string | string[];
    status?: string | string[];
    publisher?: string | string[];
  }>;
};

/**
 * [概要]
 * ポイント交換商品一覧ページ
 */
export default async function Page(props: Props) {
  const searchParams = await props.searchParams;
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（自治体担当者、または、その上位権限を持つユーザーのみ）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  // 作成権限があるか（自治体管理者のみがポイント交換商品を作成できる）
  const canCreate = checkUserAccess("provider", {
    role: "ADMIN",
    user,
    returnType: "boolean",
  });

  const publisherArray = toArray(searchParams.publisher);
  // 発行元のフィルターに自治体が含まれているか
  const publisherProvider = publisherArray.includes("provider");
  // 発行元のフィルターから自治体を除外
  const publisherMerchantIds = publisherArray.filter(
    (publisher) => publisher !== "provider",
  );

  // ポイント交換商品の一覧、加盟店一覧を取得
  const [pointRewards, merchants] = await Promise.all([
    listPointRewards({
      page: Number(searchParams.page ?? 0),
      pageSize: Number(searchParams.pageSize ?? 10) as PageSizeEnum,
      filter: {
        search: searchParams.search,
        category: toArray(searchParams.category),
        status: toArray(searchParams.status),
        createdByMerchantId: publisherMerchantIds,
        provider: publisherProvider,
      },
    }),
    listMerchants(),
  ]);

  // merchantsを発行元オプション形式に変換
  const publisherOptions = merchants.data.map((merchant) => ({
    id: merchant.id,
    name: merchant.name,
  }));

  return (
    <DashboardShell>
      <DashboardHeader heading="ポイント交換商品" />
      {/* 新規登録ボタン */}
      {canCreate ? (
        <div className="flex justify-end">
          <Link href="./reward/new" prefetch={false}>
            <Button>
              <Plus className="mr-2 size-4" />
              新規登録
            </Button>
          </Link>
        </div>
      ) : null}

      {/* ポイント交換商品一覧 */}
      <PointRewardList
        data={pointRewards.pointRewards}
        totalCount={pointRewards.count}
        publisherOptions={[
          { id: "provider", name: siteConfig.provider.name },
          ...publisherOptions,
        ]}
      />
    </DashboardShell>
  );
}
