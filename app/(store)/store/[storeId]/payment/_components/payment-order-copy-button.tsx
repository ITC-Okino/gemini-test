"use client";

import { buttonVariants } from "@/core/components/ui/button";
import { useToast } from "@/core/components/ui/use-toast";
import { cn } from "@/core/lib/utils";
import { CopyIcon } from "lucide-react";
import { useCallback } from "react";

type Props = {
  text: string;
};

/**
 * テキストをコピーするボタン
 * @param text コピーするテキスト
 * @returns
 */
export default function PaymentOrderCopyButton({ text }: Props) {
  const { toast } = useToast();

  // テキストコピー
  const handleClick = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text);
      return toast({
        title: "取引番号をコピーしました",
      });
    } catch (_) {
      toast({
        title: "コピーに失敗しました",
      });
    }
  }, [text, toast]);

  return (
    <button
      onClick={handleClick}
      className={cn(buttonVariants({ variant: "ghost", size: "icon" }))}
      aria-label="取引番号をコピー"
    >
      <CopyIcon className="h-4 w-4" />
    </button>
  );
}
