import Subheader from "@/app/(user)/_components/subheader";
import { checkExceededMaxCount } from "@/app/(user)/_service/pointReward/check-exceeded-max-count";
import { getPointReward } from "@/app/(user)/_service/pointReward/get-point-reward";
import { isOdakyuOneConnected } from "@/app/_service/oidc/odakyu-one/is-odakyu-one-connected";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { DateTime } from "@/core/lib/date";
import { redirect } from "next/navigation";
import PointRewardDetail from "./_components/point-reward-detail";
import { listStores } from "./_service/list-stores";

type Props = {
  params: Promise<{
    rewardId: string;
  }>;
};

/**
 * [概要]
 * ポイント交換商品の詳細ページ
 */
export default async function Page(props: Props) {
  const { rewardId } = await props.params;

  const user = await checkCurrentUser();

  const [reward, exceededMaxCount, odakyuOneConnected] = await Promise.all([
    // ポイント交換商品を取得
    getPointReward(rewardId),
    // 交換数チェック
    checkExceededMaxCount(rewardId),
    // 小田急ONE連携状態を取得
    isOdakyuOneConnected({ user }),
  ]);

  // 交換期限切れまたは上限数超過の場合はエラー表示
  if (
    exceededMaxCount.exceeded ||
    (reward.endAt && DateTime.fromJSDate(reward.endAt) < DateTime.now())
  ) {
    redirect("/error/link-expired");
  }

  // 最大交換数
  const maxCount =
    reward.limitCount === null
      ? undefined
      : reward.limitCount - exceededMaxCount.count;

  // 使える店舗一覧
  const stores = reward.store
    ? [reward.store]
    : reward.merchantId
      ? await listStores({ merchantId: reward.merchantId, limit: 4 })
      : [];

  return (
    <DashboardShell className="flex flex-grow flex-col items-stretch bg-background">
      <Subheader title="ポイント交換商品" backButton />
      {/* ポイント交換商品の詳細 */}
      <PointRewardDetail
        reward={reward}
        maxCount={maxCount}
        stores={stores}
        odakyuOneConnected={odakyuOneConnected}
      />
    </DashboardShell>
  );
}
