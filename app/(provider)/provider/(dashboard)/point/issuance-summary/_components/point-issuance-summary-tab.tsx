"use client";

import { Tabs, TabsList, TabsTrigger } from "@/core/components/ui/tabs";
import { useRouter } from "next/navigation";
import React from "react";

export type PointIssuanceSummaryTabValue = "event" | "merchant-division";

/**
 * ポイント発行集計画面のタブ切り替えコンポーネント
 */
export default function PointIssuanceSummaryTab({
  tab,
}: {
  tab: PointIssuanceSummaryTabValue;
}) {
  const [isPending, startTransition] = React.useTransition();
  const router = useRouter();

  const handleTabChange = React.useCallback(
    (value: string) => {
      const selectedTab = value as PointIssuanceSummaryTabValue;
      if (selectedTab) {
        startTransition(() => {
          const base = "/provider/point/issuance-summary";
          if (selectedTab === "event") {
            router.replace(base);
          } else {
            router.replace(`${base}/${selectedTab}`);
          }
        });
      }
    },
    [router],
  );

  return (
    <Tabs
      className="w-fit"
      value={tab}
      defaultValue="event"
      onValueChange={handleTabChange}
    >
      <TabsList className="grid grid-cols-2">
        <TabsTrigger disabled={isPending} value="event">
          イベント別
        </TabsTrigger>
        <TabsTrigger disabled={isPending} value="merchant-division">
          加盟店・部門別
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
