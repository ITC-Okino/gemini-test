"use client";

import { Button, type ButtonProps } from "@/core/components/ui/button";
import { useRouter } from "next/navigation";
import { cn } from "../lib/utils";

export type ErrorCardFallbackButtonProps = {
  label: string;
  variant?: ButtonProps["variant"];
  className?: string;
} & (
  | {
      path: string;
      replace?: boolean;
      refresh?: undefined;
    }
  | {
      path?: undefined;
      replace?: undefined;
      refresh: boolean;
    }
);

/**
 * エラーカードのフォールバックボタン
 */
export default function ErrorCardFallbackButton(
  options: ErrorCardFallbackButtonProps,
) {
  const router = useRouter();

  function onFallbackButtonClick() {
    if (options.path) {
      return options.replace
        ? router.replace(options.path)
        : router.push(options.path);
    }

    if (options.refresh) {
      return router.refresh();
    }
  }

  return (
    <Button
      size="lg"
      className={cn("w-full sm:w-auto", options.className)}
      variant={options.variant}
      onClick={onFallbackButtonClick}
    >
      {options.label}
    </Button>
  );
}
