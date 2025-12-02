import Subheader from "@/app/(user)/_components/subheader";
import { getPointReward } from "@/app/(user)/_service/pointReward/get-point-reward";
import { DashboardShell } from "@/core/components/shell";
import { notFound } from "next/navigation";
import { StoreList } from "../_components/store-list";
import { listStores } from "../_service/list-stores";

type Props = {
  params: Promise<{
    rewardId: string;
  }>;
};

/**
 * 使えるお店一覧ページ
 */
export default async function Page(props: Props) {
  const { rewardId } = await props.params;

  // ポイント交換商品を取得
  const reward = await getPointReward(rewardId);
  if (!reward.merchantId) {
    return notFound();
  }

  // 加盟店に紐づく店舗の一覧を取得
  const stores = await listStores({ merchantId: reward.merchantId });

  return (
    <DashboardShell className="flex flex-grow flex-col items-stretch gap-3 bg-background">
      <Subheader title="使えるお店" backButton />

      <div className="flex flex-col gap-2 px-4">
        <StoreList stores={stores} />
      </div>
    </DashboardShell>
  );
}
