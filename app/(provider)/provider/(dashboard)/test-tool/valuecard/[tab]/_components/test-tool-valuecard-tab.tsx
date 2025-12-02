"use client";

import { useRouter } from "next/navigation";
import React from "react";

import { Tabs, TabsList, TabsTrigger } from "@/core/components/ui/tabs";

export type TestToolValueCardTabValue =
  | "get-balance"
  | "activate"
  | "charge"
  | "charge-cancel"
  | "use"
  | "return"
  | "get-balance-token"
  | "issue-token";

/**
 * [概要]
 * バリューカードの操作ツールの切り替えタブ
 */
export default function TestToolValueCardTab({
  tab,
}: {
  tab: TestToolValueCardTabValue;
}) {
  const [isPending, startTransition] = React.useTransition();
  const router = useRouter();
  return (
    <Tabs
      className="flex flex-col gap-1"
      defaultValue={tab}
      onValueChange={(value) => {
        const tab = value as TestToolValueCardTabValue;
        if (tab) {
          startTransition(() => {
            const base = "/provider/test-tool/valuecard";
            router.push(`${base}/${tab}`);
          });
        }
      }}
    >
      <TabsList className="grid max-w-[800px] grid-cols-4">
        <TabsTrigger disabled={isPending} value="activate">
          アクティベート
        </TabsTrigger>
        <TabsTrigger disabled={isPending} value="get-balance">
          残高照会
        </TabsTrigger>
        <TabsTrigger disabled={isPending} value="issue-token">
          トークン発行
        </TabsTrigger>
        <TabsTrigger disabled={isPending} value="get-balance-token">
          残高照会（トークン）
        </TabsTrigger>
      </TabsList>
      <TabsList className="grid max-w-[800px] grid-cols-4">
        <TabsTrigger disabled={isPending} value="charge">
          チャージ
        </TabsTrigger>
        <TabsTrigger disabled={isPending} value="charge-cancel">
          チャージ取り消し
        </TabsTrigger>
        <TabsTrigger disabled={isPending} value="use">
          利用
        </TabsTrigger>
        <TabsTrigger disabled={isPending} value="return">
          返品
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
