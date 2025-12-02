import Subheader from "@/app/(user)/_components/subheader";
import { getUserAccountCardWithBalance } from "@/app/(user)/_service/account/get-user-account-card-with-balance";
import { checkExceededMaxCount } from "@/app/(user)/_service/pointReward/check-exceeded-max-count";
import { getPointReward } from "@/app/(user)/_service/pointReward/get-point-reward";
import { checkUserWithAccount } from "@/app/(user)/_service/provider/check-user-with-account.ts";
import { getPointRewardIssuer } from "@/app/(user)/_utils/pointReward/get-point-reward-issuer";
import { isOdakyuOneConnected } from "@/app/_service/oidc/odakyu-one/is-odakyu-one-connected";
import { isExpiredRewardAt } from "@/app/_utils/point/reward/is-expired-reward-at";
import { DateTime } from "@/core/lib/date";
import type { prefectureIds } from "@/core/lib/options/prefecture-options";
import { isOdakyuOneAuthEnabled } from "@/core/lib/utils/process";
import { redirect } from "next/navigation";
import PointRewardPayForm from "./_components/point-reward-pay-form";

type Props = {
  params: Promise<{
    rewardId: string;
  }>;
  searchParams: Promise<{
    count: string;
  }>;
};

/**
 * [概要]
 * ポイント交換商品の決済確認ページ
 */
export default async function Page(props: Props) {
  const { rewardId } = await props.params;
  const searchParams = await props.searchParams;

  // ポイント交換商品を取得
  const [user, reward, { balance }, exceededMaxCount] = await Promise.all([
    checkUserWithAccount(),
    getPointReward(rewardId),
    getUserAccountCardWithBalance(),
    checkExceededMaxCount(rewardId),
  ]);

  // 交換期限切れまたは上限数超過の場合はエラー表示
  if (
    exceededMaxCount.exceeded ||
    (reward.endAt && DateTime.fromJSDate(reward.endAt) < DateTime.now())
  ) {
    redirect("/error/link-expired");
  }

  // 数量を取得（商品と寄付の場合のみ）
  const count =
    reward.category === "PRODUCT" || reward.category === "DONATION"
      ? Number(searchParams.count) || 1
      : undefined;

  // 料金を計算
  const price = reward.requiredPoint * (count || 1);

  // 発行元を取得
  const issuer = getPointRewardIssuer({
    isCreatedMerchant: !!reward.createdByMerchantId,
    storeName: reward.store?.name,
    merchantName: reward.merchant?.name,
    providerDivisionName: reward.providerDivision?.name,
  });

  // OP_GIFTの場合、OP連携をチェック
  const isLinkedOdakyuOne =
    reward.category === "OP_GIFT" && isOdakyuOneAuthEnabled
      ? await isOdakyuOneConnected({ user })
      : false;

  return (
    <div className="flex flex-grow flex-col gap-2 bg-background pb-20">
      <Subheader title="ポイント交換手続き" backButton />

      <div className="flex flex-col">
        <div className="px-4 py-5 text-sm">
          <p className="">
            「申し込む」ボタンを押すと、ポイントと商品の交換手続きが完了します。
          </p>
          <p>お申し込み後のキャンセルはできませんので、ご注意ください。</p>
        </div>

        <div className="w-full px-4">
          <div className="h-[1px] bg-border" />
        </div>

        <div className="mt-2 flex flex-col gap-4 p-5">
          <div className="flex flex-col gap-2">
            <div className="text-muted-foreground text-sm">{issuer}</div>
            <h2 className="font-bold">{reward.name}</h2>
          </div>

          <dl className="grid grid-cols-[auto,auto] items-center justify-between gap-4 overflow-x-auto whitespace-nowrap text-sm">
            {count ? (
              <>
                <dt>数量</dt>
                <dd className="text-right">
                  <span className="font-semibold text-xl">
                    {count.toLocaleString()}
                  </span>
                  <span className="ml-1">口</span>
                </dd>
              </>
            ) : null}

            <dt>必要なポイント</dt>
            <dd className="text-right">
              <span className="font-semibold text-xl">
                {price.toLocaleString()}
              </span>
              <span className="ml-1">pt</span>
            </dd>

            <dt>交換後のポイント</dt>
            <dd className="text-right">
              <span className="font-semibold text-xl">
                {(balance.result.pointBalance - price).toLocaleString()}
              </span>
              <span className="ml-1">pt</span>
            </dd>
          </dl>
        </div>

        <PointRewardPayForm
          rewardId={rewardId}
          rewardCategory={reward.category}
          isExpiredReward={isExpiredRewardAt(reward.endAt)}
          count={count}
          requiredPoint={reward.requiredPoint}
          pointBalance={balance.result.pointBalance}
          isLinkedOdakyuOne={isLinkedOdakyuOne}
          initialUserShipment={
            reward.category === "PRODUCT"
              ? {
                  name: user.userAccount.name,
                  address: {
                    zip: user.userAccount.zip,
                    prefecture: user.userAccount
                      .prefecture as (typeof prefectureIds)[number],
                    city: user.userAccount.city,
                    address1: user.userAccount.address1,
                  },
                }
              : undefined
          }
        />
      </div>
    </div>
  );
}
