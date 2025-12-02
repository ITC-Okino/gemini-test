import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { Button } from "@/core/components/ui/button";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import type { PageSizeEnum } from "@/core/types/data-table";
import { Plus } from "lucide-react";
import Link from "next/link";
import { getMerchant } from "../../../../_service/get-merchant";
import PointRewardList from "./_components/point-reward-list";
import PointRewardQr from "./_components/point-reward-qr";
import { listPointRewards } from "./_service/list-point-rewards";

type Props = {
  params: Promise<{
    merchantId: string;
  }>;
  searchParams: Promise<{
    page?: string;
    pageSize?: string;
    search?: string;
    status?: string[];
    category?: string[];
  }>;
};

/**
 * [概要]
 * ポイント交換商品一覧ページ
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

  const [merchant, pointRewards] = await Promise.all([
    getMerchant({ merchantId: params.merchantId }),
    listPointRewards({
      merchantId: params.merchantId,
      page: Number(searchParams.page ?? 0),
      pageSize: Number(searchParams.pageSize ?? 10) as PageSizeEnum,
      filter: {
        search: searchParams.search,
        status: searchParams.status,
        category: searchParams.category,
      },
    }),
  ]);

  // NOTE: 自治体メンバーは新規登録ボタンを表示しない
  const canCreate = !user.providerMember;

  return (
    <DashboardShell>
      <DashboardHeader heading="ポイント交換商品" />
      {/* QRコード生成 */}
      <PointRewardQr
        merchantId={params.merchantId}
        merchantName={merchant.name}
        url={`${process.env.NEXT_PUBLIC_APP_URL}/points/rewards/?merchantId=${params.merchantId}`}
      />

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
      />
    </DashboardShell>
  );
}
