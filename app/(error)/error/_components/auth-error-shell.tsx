"use client";

import ErrorShell from "@/core/components/error-shell";
import { useMainFallbackButtonProps } from "../_service/use-fallback-home-path";

type AuthErrorShellProps = {
  error?: string;
  errorDescription?: string;
};

/**
 * 認証でエラーが発生した場合のエラー画面。
 */
export default function AuthErrorShell({
  errorDescription,
}: AuthErrorShellProps) {
  const mainFallbackButtonProps = useMainFallbackButtonProps({
    variant: "ghost",
  });

  return (
    <ErrorShell
      title="認証に失敗しました"
      description={
        errorDescription ||
        "認証に失敗しました。時間をおいて再度お試しください。"
      }
      fallbackButtons={[
        { label: "再読み込み", refresh: true },
        mainFallbackButtonProps,
      ]}
    />
  );
}
