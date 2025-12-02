"use client";

import { Tabs, TabsList, TabsTrigger } from "@/core/components/ui/tabs";
import { cn } from "@/core/lib/utils";
import Link from "next/link";

export type CouponTabValue = "list" | "my";

export function CouponTab({ tab }: { tab: CouponTabValue }) {
  const tabList = [
    {
      value: "list",
      label: "クーポン一覧",
      href: "/payment/coupon",
    },
    {
      value: "my",
      label: "Myクーポン",
      href: "/payment/coupon/my",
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
