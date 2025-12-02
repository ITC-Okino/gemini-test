"use client";

import ErrorShell from "@/core/components/error-shell";
import { useMainFallbackButtonProps } from "../_service/use-fallback-home-path";

/**
 * リンクの有効期限が過ぎている場合のエラー画面
 */
export default function LinkExpiredErrorShell() {
  const mainFallbackButtonProps = useMainFallbackButtonProps();

  return (
    <ErrorShell
      title="リンクが無効です"
      description="URLの有効期限が過ぎているか、無効になっている可能性があります。"
      fallbackButtons={[mainFallbackButtonProps]}
    />
  );
}
