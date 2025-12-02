"use client";

import { useRouter } from "next/navigation";
import React from "react";

import { Tabs, TabsList, TabsTrigger } from "@/core/components/ui/tabs";
import {
  type PointRewardCategory,
  PointRewardCategoryEnum,
} from "@/db/schema/point.enum";

export type PointRewardTabValue = "detail" | "history";

/**
 * [概要]
 * ポイント交換商品詳細画面のタブ切り替えコンポーネント
 */
export default function PointRewardTab({
  tab,
  pointRewardId,
  pointRewardCategory,
  merchantId,
}: {
  tab: PointRewardTabValue;
  pointRewardId: string;
  pointRewardCategory: PointRewardCategory; // カテゴリによって一覧ページを出し分ける
  merchantId: string;
}) {
  const [isPending, startTransition] = React.useTransition();
  const router = useRouter();
  return (
    <Tabs
      className="w-fit"
      defaultValue={tab}
      onValueChange={(value) => {
        const tab = value as PointRewardTabValue;
        const base = `/merchant/${merchantId}/point/reward/${pointRewardId}`;
        if (tab) {
          startTransition(() => {
            if (tab === "detail") {
              router.push(base);
            } else {
              if (pointRewardCategory === PointRewardCategoryEnum.PRODUCT) {
                // 商品の場合は発送履歴が表示される
                router.replace(`${base}/history/product`);
              } else if (
                pointRewardCategory === PointRewardCategoryEnum.DONATION
              ) {
                // 寄付の場合は寄付履歴が表示される
                router.replace(`${base}/history/donation`);
              } else {
                // 商品以外の場合は申し込み履歴が表示される
                router.replace(`${base}/history/non-product`);
              }
            }
          });
        }
      }}
    >
      <TabsList className="grid grid-cols-2">
        <TabsTrigger disabled={isPending} value="detail">
          商品詳細
        </TabsTrigger>
        <TabsTrigger disabled={isPending} value="history">
          申し込み履歴
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
