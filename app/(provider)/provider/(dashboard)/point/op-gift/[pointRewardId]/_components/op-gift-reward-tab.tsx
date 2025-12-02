"use client";

import { Tabs, TabsList, TabsTrigger } from "@/core/components/ui/tabs";
import { useRouter } from "next/navigation";
import React from "react";

export type OPGiftRewardTabValue = "detail" | "applications" | "card-stock";

type Props = {
  pointRewardId: string;
  tab: OPGiftRewardTabValue;
};

/**
 * [概要]
 * OPギフト商品詳細のタブナビゲーション
 *
 * [タブ]
 * - 商品詳細
 * - 申し込み履歴
 * - OPギフトコード管理
 */
export default function OPGiftRewardTab({ pointRewardId, tab }: Props) {
  const [isPending, startTransition] = React.useTransition();
  const router = useRouter();

  return (
    <div className="mb-6">
      <Tabs
        className="w-fit"
        defaultValue={tab}
        onValueChange={(value) => {
          const tabValue = value as OPGiftRewardTabValue;
          const base = `/provider/point/op-gift/${pointRewardId}`;
          if (tabValue) {
            startTransition(() => {
              if (tabValue === "detail") {
                router.replace(base);
              } else if (tabValue === "applications") {
                router.replace(`${base}/applications`);
              } else if (tabValue === "card-stock") {
                router.replace(`${base}/card-stock`);
              }
            });
          }
        }}
      >
        <TabsList className="grid grid-cols-3">
          <TabsTrigger disabled={isPending} value="detail">
            商品詳細
          </TabsTrigger>
          <TabsTrigger disabled={isPending} value="applications">
            申し込み履歴
          </TabsTrigger>
          <TabsTrigger disabled={isPending} value="card-stock">
            OPギフトコード管理
          </TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  );
}
