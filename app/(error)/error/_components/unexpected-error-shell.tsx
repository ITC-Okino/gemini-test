"use client";

import ErrorShell from "@/core/components/error-shell";
import { useMainFallbackButtonProps } from "../_service/use-fallback-home-path";

/**
 * 予期せぬエラーが発生した場合のエラー画面
 */
export default function UnexpectedErrorShell() {
  const mainFallbackButtonProps = useMainFallbackButtonProps({
    variant: "ghost",
  });

  return (
    <ErrorShell
      title="予期せぬエラーが発生しました"
      description={
        "ご迷惑をおかけし申し訳ございません。\n" +
        "予期しない問題が発生したため、操作を中断しました。\n" +
        "しばらくたってからもう一度お試しください。"
      }
      fallbackButtons={[
        { label: "再読み込み", refresh: true },
        mainFallbackButtonProps,
      ]}
    />
  );
}
