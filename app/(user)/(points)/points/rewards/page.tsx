import Subheader from "@/app/(user)/_components/subheader";
import { getPointRewardIssuer } from "@/app/(user)/_utils/pointReward/get-point-reward-issuer";
import { opGiftConfig } from "@/app/_config/op-gift/config";
import { siteConfig } from "@/app/_config/site-config";
import SearchFilter from "@/core/components/search-filter";
import SelectFilter from "@/core/components/select-filter";
import { DashboardShell } from "@/core/components/shell";
import { Button } from "@/core/components/ui/button";
import { Card } from "@/core/components/ui/card";
import { dateFormat } from "@/core/lib/date";
import { placeholders } from "@/core/lib/utils/placeholders";
import { Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { getMerchant } from "./_service/get-merchant";
import { listPointReward } from "./_service/list-point-reward";

/**
 * [概要]
 * ポイント交換商品一覧ページ
 */
export default async function Page(props: {
  searchParams: Promise<{
    merchantId?: string;
    search?: string;
    sort?: string;
  }>;
}) {
  const searchParams = await props.searchParams;

  // 加盟店情報を取得
  const merchant = searchParams.merchantId
    ? await getMerchant(searchParams.merchantId)
    : null;

  // ポイント交換商品一覧を取得(加盟店IDがある場合は、その加盟店の商品のみを取得)
  const rewards = merchant
    ? await listPointReward(merchant.id, {
        search: searchParams.search,
        sort: searchParams.sort,
      })
    : await listPointReward(undefined, {
        search: searchParams.search,
        sort: searchParams.sort,
      });

  // 発行元を取得し、ポイント交換商品データを整形
  const formatRewards = rewards.map((reward) => {
    const issuer = getPointRewardIssuer({
      isCreatedMerchant: !!reward.createdByMerchantId,
      merchantName: reward.merchant?.name,
      storeName: reward.store?.name,
      providerDivisionName: reward.providerDivision?.name,
    });

    return {
      ...reward,
      issuer,
    };
  });

  // 並び替えオプション
  const sortOptions = [
    { id: "newest", name: "新着順" },
    { id: "store", name: "使えるお店順" },
    { id: "points-high", name: "ポイントが多い順" },
    { id: "points-low", name: "ポイントが少ない順" },
  ];

  return (
    <DashboardShell className="flex flex-grow flex-col items-stretch bg-background">
      <Subheader title="ポイント交換商品" backButton />

      {merchant && (
        <div className="px-4 font-bold text-lg">
          {merchant.name}で使えるポイント交換商品
        </div>
      )}

      <div className="flex flex-col items-end justify-end gap-4 px-4 sm:flex-row">
        {/* キーワード検索（設定がtrueの場合のみ表示） */}
        {siteConfig.user.pointReward.searchVisibility && (
          <SearchFilter
            searchParamName="search"
            placeholder={placeholders.keywordSearch}
            defaultValue={searchParams.search ?? ""}
          />
        )}

        {/* 並び替え */}
        <SelectFilter
          label="並び替え"
          labelHidden={true}
          searchParamName="sort"
          placeholder="並び替えを選択"
          selected={searchParams.sort ?? "newest"}
          options={sortOptions}
          allOptionHidden={true}
        />
      </div>

      <div className="flex flex-col gap-2 px-4">
        {formatRewards.length > 0 ? (
          formatRewards.map((reward) => {
            const isOPGift = reward.category === "OP_GIFT";
            return (
              <Link key={reward.id} href={`/points/rewards/${reward.id}`}>
                <Card className="flex gap-2 p-3">
                  <div>
                    {/* サムネイル */}
                    <Image
                      src={reward.image || opGiftConfig.defaultImage}
                      // 元の画像のサイズは3:2。これを1:1のcoverで表示する。
                      width={90}
                      height={60}
                      alt="thumbnail"
                      className="h-[60px] w-[60px] rounded-lg object-cover"
                    />
                  </div>

                  <div className="flex flex-grow flex-col gap-1">
                    <div className="text-muted-foreground text-xs">
                      {isOPGift ? opGiftConfig.issuer : reward.issuer}
                    </div>

                    {/* 商品名 */}
                    <div className="font-bold text-sm">{reward.name}</div>

                    {/* 交換期限 */}
                    {reward.endAt && (
                      <div className="text-xs">
                        交換： {dateFormat(reward.endAt, "yyyy年M月d日")}まで
                      </div>
                    )}

                    {/** 必要ポイント */}
                    <div className="self-end text-primary">
                      <span className="font-semibold text-lg">
                        {reward.requiredPoint.toLocaleString()}
                      </span>
                      <span className="ml-1 text-sm">pt</span>
                    </div>
                  </div>
                </Card>
              </Link>
            );
          })
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 px-4 pt-2 pb-6">
            <Search className="size-16 text-border" />
            <p className="text-center font-medium text-muted-foreground text-sm">
              一致するポイント交換商品が
              <br />
              見つかりません。
              <br />
              別のキーワードをお試しください。
            </p>
          </div>
        )}
      </div>

      {merchant && (
        <div className="px-4">
          <Link href="/home" className="w-full">
            <Button variant="secondary" className="w-full bg-[#E5F9F6]">
              {siteConfig.name}TOPへ
            </Button>
          </Link>
        </div>
      )}
    </DashboardShell>
  );
}
