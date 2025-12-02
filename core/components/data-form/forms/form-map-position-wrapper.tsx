"use client";

import dynamic from "next/dynamic";
import type { FormMapPositionProps } from "./form-map-position";

// Leafletコンポーネントを動的にインポート
const MapComponent = dynamic(() => import("./form-map-position"), {
  ssr: false, // SSRを無効化
  loading: () => <div>地図を読み込み中...</div>,
});

export function FormMapPositionWrapper({
  name,
  property,
  mode,
}: FormMapPositionProps) {
  return <MapComponent name={name} property={property} mode={mode} />;
}
