"use client";

import { Tabs, TabsList, TabsTrigger } from "@/core/components/ui/tabs";
import { useRouter } from "next/navigation";
import React from "react";

type UserTabValue = "detail" | "history";

type UserTabProps = {
  tab: UserTabValue;
  userId: string;
};

/**
 * [概要]
 * ユーザー詳細画面のタブ切り替えコンポーネント
 */
export default function UserTab({ tab, userId }: UserTabProps) {
  const [isPending, startTransition] = React.useTransition();
  const router = useRouter();

  const handleTabChange = React.useCallback(
    (value: string) => {
      const selectedTab = value as UserTabValue;
      if (selectedTab) {
        startTransition(() => {
          const base = "/provider/users";
          const path =
            selectedTab === "detail"
              ? `${base}/${userId}`
              : `${base}/${userId}/history`;
          router.replace(path);
        });
      }
    },
    [userId, router],
  );

  return (
    <Tabs
      className="w-fit"
      value={tab}
      defaultValue="detail"
      onValueChange={handleTabChange}
    >
      <TabsList className="grid grid-cols-2">
        <TabsTrigger disabled={isPending} value="detail">
          ユーザー詳細
        </TabsTrigger>
        <TabsTrigger disabled={isPending} value="history">
          地域Pay利用履歴
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
