"use client";

import { Skeleton } from "@/core/components/ui/skeleton";
import dynamic from "next/dynamic";

/**
 * [概要]
 * 収集エリアを表示するコンポーネントのラッパー
 *
 * [詳細]
 * サーバーサイドでは収集エリアを読み込むことができないため、クライアントサイドで動的に読み込む必要がある。
 * このラッパーを使用して収集エリアコンポーネントを読み込む。
 */
const CleanDisplay = dynamic(() => import("./clean-display"), {
  ssr: false,
  loading: () => (
    <div className="flex h-auto w-full flex-col items-center gap-3 whitespace-nowrap">
      <div className="flex flex-grow items-center">
        <Skeleton className="w-32 text-transparent">ごみ種類</Skeleton>
      </div>
      <div className="flex items-center gap-1">
        <Skeleton className="w-20 text-transparent text-xs ">
          ゴミカレンダー
        </Skeleton>
      </div>
    </div>
  ),
});

export function CleanDisplayWrapper() {
  return <CleanDisplay />;
}
