"use client";

import ErrorShell from "@/core/components/error-shell";
import { useMainFallbackButtonProps } from "../_service/use-fallback-home-path";

/**
 * アクセス権限が存在しない場合のエラー画面
 */
export default function ForbiddenErrorShell() {
  const mainFallbackButtonProps = useMainFallbackButtonProps();

  return (
    <ErrorShell
      title="アクセス権限がありません"
      description={
        "このページを表示する権限がありません。アクセス許可が必要な場合は、管理者にお問い合わせください。"
      }
      fallbackButtons={[mainFallbackButtonProps]}
    />
  );
}
