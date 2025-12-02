"use client";

import ErrorShell from "@/core/components/error-shell";
import { useMainFallbackButtonProps } from "../_service/use-fallback-home-path";

/**
 * 404 Not Found のエラー画面
 */
export default function NotFoundErrorShell() {
  const mainFallbackButtonProps = useMainFallbackButtonProps();

  return (
    <ErrorShell
      code="404"
      title="お探しのページは見つかりませんでした"
      description={
        "お探しのページは存在しないか、他のURLへ移転もしくは削除された可能性があります。"
      }
      fallbackButtons={[mainFallbackButtonProps]}
    />
  );
}
