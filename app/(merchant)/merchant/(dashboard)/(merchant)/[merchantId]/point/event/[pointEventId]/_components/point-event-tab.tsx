"use client";

import { useRouter } from "next/navigation";
import React from "react";

import { Tabs, TabsList, TabsTrigger } from "@/core/components/ui/tabs";

type PointEventTabValue = "detail" | "history";

/**
 * [概要]
 * ポイントイベント詳細画面のタブ切り替えコンポーネント
 */
export default function PointEventTab({
  tab,
  pointEventId,
  merchantId,
}: {
  tab: PointEventTabValue;
  pointEventId: string;
  merchantId: string;
}) {
  const [isPending, startTransition] = React.useTransition();
  const router = useRouter();
  return (
    <Tabs
      className="w-fit"
      defaultValue={tab}
      onValueChange={(value) => {
        const tab = value as PointEventTabValue;
        const base = `/merchant/${merchantId}/point/event/${pointEventId}`;
        if (tab) {
          startTransition(() => {
            if (tab === "detail") {
              router.replace(base);
            } else {
              router.replace(`${base}/history`);
            }
          });
        }
      }}
    >
      <TabsList className="grid grid-cols-2">
        <TabsTrigger disabled={isPending} value="detail">
          イベント詳細
        </TabsTrigger>
        <TabsTrigger disabled={isPending} value="history">
          ポイント付与履歴
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
