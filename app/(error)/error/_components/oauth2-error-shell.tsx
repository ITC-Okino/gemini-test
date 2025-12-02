"use client";

import ErrorShell from "@/core/components/error-shell";
import { useMainFallbackButtonProps } from "../_service/use-fallback-home-path";

/**
 * OAuth2エラー画面。
 */
export default function OAuth2ErrorShell({
  errorDescription,
}: {
  errorDescription?: string;
}) {
  const mainFallbackButtonProps = useMainFallbackButtonProps({
    variant: "ghost",
  });

  return (
    <ErrorShell
      title="認証に失敗しました"
      description={
        errorDescription ||
        "認証処理中に問題が発生しました。\n" +
          "お手数ですが、もう一度お試しください。"
      }
      fallbackButtons={[mainFallbackButtonProps]}
    />
  );
}
