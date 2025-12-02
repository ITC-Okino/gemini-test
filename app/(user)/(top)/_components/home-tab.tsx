"use client";

import { useRouter } from "next/navigation";
import React from "react";

import { Tabs, TabsList, TabsTrigger } from "@/core/components/ui/tabs";

export type HomeTabValue = "home" | "process" | "local";

/**
 * [概要]
 * 各自治体スーパーアプリのトップページで表示するタブ
 * ホーム、手続き、地域情報
 */
export default function HomeTab({ tab }: { tab: HomeTabValue }) {
  const [isPending, startTransition] = React.useTransition();
  const router = useRouter();
  return (
    <Tabs
      className="w-full bg-background px-3 py-2"
      defaultValue={tab}
      onValueChange={(value) => {
        const tab = value as HomeTabValue;
        if (tab) {
          startTransition(() => {
            router.push(`/${tab}`);
          });
        }
      }}
    >
      <TabsList className="grid grid-cols-3 rounded-full text-accent-foreground">
        <TabsTrigger
          disabled={isPending}
          value="home"
          className="rounded-full font-semibold data-[state=active]:text-primary"
        >
          ホーム
        </TabsTrigger>
        <TabsTrigger
          disabled={isPending}
          value="process"
          className="rounded-full font-semibold data-[state=active]:text-primary"
        >
          手続き
        </TabsTrigger>
        <TabsTrigger
          disabled={isPending}
          value="local"
          className="rounded-full font-semibold data-[state=active]:text-primary"
        >
          地域情報
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
