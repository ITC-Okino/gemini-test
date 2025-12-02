"use client";

import ErrorShell from "@/core/components/error-shell";

/**
 * メンテナンス時のエラー画面
 */
export default function MaintenanceErrorShell() {
  return (
    <ErrorShell
      title="サービスを一時停止しております"
      description={
        "ご不便をおかけし申し訳ございません。\n" +
        "現在、一時的にご利用いただけない状態となっております。\n" +
        "正常にご利用いただけるよう、解決に向けて取り組んでおりますので、しばらくたってから、もう一度お試しください。"
      }
      fallbackButtons={[{ label: "再読み込み", refresh: true }]}
    />
  );
}
