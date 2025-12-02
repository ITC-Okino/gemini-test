"use client";

import dynamic from "next/dynamic";

/**
 * [概要]
 * 店舗の位置を表示する地図コンポーネントのラッパー
 *
 * [詳細]
 * サーバーサイドでは地図を読み込むことができないため、クライアントサイドで動的に読み込む必要がある。
 * このラッパーを使用して地図コンポーネントを読み込む。
 */
const StoreMap = dynamic(() => import("./store-map"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-muted">
      <div className="text-muted-foreground text-sm">地図を読み込み中...</div>
    </div>
  ),
});

type Props = {
  latitude: number;
  longitude: number;
};

export function StoreMapWrapper({ latitude, longitude }: Props) {
  return <StoreMap latitude={latitude} longitude={longitude} />;
}
