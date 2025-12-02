"use client";

import { Button } from "@/core/components/ui/button";
import { useToast } from "@/core/components/ui/use-toast";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import { cn } from "@/core/lib/utils";
import type { PointUsagePreference } from "@/db";
import { CheckIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { updateUserPointUsagePreference } from "../_service/update-user-point-usage-preference-action";

type Props = {
  selected: PointUsagePreference;
};

/**
 * [概要]
 * ポイント使用設定選択カード
 */
export default function PointUsagePreferenceSelectorCards({ selected }: Props) {
  const { toast } = useToast();
  const router = useRouter();

  const [optimisticSelected, setOptimisticSelected] = useState(selected);
  const [isSelecting, startSelectingTransition] = useTransition();
  const selectedValue = isSelecting ? optimisticSelected : selected;

  /** 選択されたオプションを更新する */
  function onSelect(value: PointUsagePreference) {
    if (isSelecting) return;

    setOptimisticSelected(value);
    startSelectingTransition(async () => {
      try {
        const result = await updateUserPointUsagePreference(value);

        // エラー時は楽観的更新を元に戻し、エラーを表示する
        if (!result.ok) {
          setOptimisticSelected(selected);
          toast({
            title: result.cause.title,
            description: result.cause.description,
            variant: "destructive",
          });
        }

        // エラー時は楽観的変更を元に戻し、エラーを表示する
      } catch {
        setOptimisticSelected(selected);
        toast({
          title: "想定外のエラーが発生しました",
          description: errorMessages.SERVER_RESPONSE_ERROR,
          variant: "destructive",
        });

        // 処理完了時は再取得
      } finally {
        router.refresh();
      }
    });
  }

  const preferenceOptions = [
    {
      value: "USE" as const,
      title: "支払いに使う",
      description: "支払い時に自動でポイントを利用します",
    },
    {
      value: "SAVE" as const,
      title: "貯める",
      description: "支払いに使用せず、まとめて使う時のために貯めておきます",
    },
  ];

  return (
    <div className="flex flex-col gap-4 px-3">
      {preferenceOptions.map((option) => (
        <Button
          key={option.value}
          variant="outline"
          className="flex h-auto items-center gap-3 px-4 py-[20px]"
          onClick={() => onSelect(option.value)}
        >
          {/** チェックボックス */}
          <div
            className={cn(
              "flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border border-primary",
              { "bg-primary": selectedValue === option.value },
            )}
          >
            {selectedValue === option.value && (
              <CheckIcon className="h-4 w-4 text-primary-foreground" />
            )}
          </div>

          {/** オプションのタイトルと説明 */}
          <div className="flex flex-grow flex-col text-left font-normal text-sm">
            <div className="mb-2 font-bold">{option.title}</div>
            <div className="whitespace-pre-wrap text-xs">
              {option.description}
            </div>
          </div>
        </Button>
      ))}
    </div>
  );
}
