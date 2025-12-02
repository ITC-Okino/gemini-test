"use client";

import { Button } from "@/core/components/ui/button";
import { cn } from "@/core/lib/utils/utils";
import { ArrowLeftIcon, XIcon } from "lucide-react";
import { useRouter } from "next/navigation";

type Props = {
  title: string;
  className?: string;
  backButton?: boolean | string | (() => void);
  cancelButton?: boolean | string | (() => void);
  children?: React.ReactNode;
};

/**
 * [概要]
 * ヘッダー部分の表示
 *
 * [詳細]
 * - 戻るボタン
 * - タイトル
 * - キャンセルボタン
 */
export default function Subheader({
  title,
  className,
  backButton,
  cancelButton,
  children,
}: Props) {
  const router = useRouter();

  return (
    <header className={cn("flex flex-col bg-background px-4", className)}>
      <div className="relative flex h-[44px] items-center justify-center">
        <div className="absolute left-0 flex items-center gap-2">
          {backButton && (
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full"
              onClick={() => {
                // 履歴が2つ以下の場合はトップページに遷移
                const windowHistory = window.history;
                if (windowHistory.length <= 2) {
                  router.push("/");
                  return;
                }

                typeof backButton === "function"
                  ? backButton()
                  : typeof backButton === "string"
                    ? router.push(backButton)
                    : router.back();
              }}
            >
              <ArrowLeftIcon className="size-5" />
            </Button>
          )}
        </div>

        <h2 className="font-semibold text-base">{title}</h2>

        <div className="absolute right-0 flex items-center gap-2">
          {cancelButton && (
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full"
              onClick={() =>
                typeof cancelButton === "function"
                  ? cancelButton()
                  : typeof cancelButton === "string"
                    ? router.push(cancelButton)
                    : router.back()
              }
            >
              <XIcon className="size-5" />
            </Button>
          )}
        </div>
      </div>

      {children}
    </header>
  );
}
