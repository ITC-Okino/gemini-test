"use client";

import { Tabs, TabsList, TabsTrigger } from "@/core/components/ui/tabs";
import { cn } from "@/core/lib/utils";
import Link from "next/link";

/**
 * ポイント交換商品の交換履歴タブの値
 *
 * - list: すべて
 * - use: つかえるクーポン
 */
export type CouponTabValue = "list" | "use";

export function PointRewardHistoryTab({ tab }: { tab: CouponTabValue }) {
  const tabList = [
    {
      value: "list",
      label: "すべて",
      href: "/payment/point/rewards/history",
    },
    {
      value: "use",
      label: "つかえるクーポン",
      href: "/payment/point/rewards/history/use",
    },
  ];

  return (
    <Tabs value={tab} defaultValue="list" className="w-full bg-background py-2">
      <TabsList className="grid w-full grid-cols-2 rounded-full">
        {tabList.map((tab) => (
          <TabsTrigger
            key={tab.value}
            value={tab.value}
            asChild
            className="rounded-full font-semibold"
          >
            <Link
              replace
              href={tab.href}
              className={cn(
                "text-secondary-foreground data-[state=active]:text-primary",
              )}
            >
              {tab.label}
            </Link>
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
