"use client";

import { updateManualSettlementAction } from "@/app/_service/settlement/update-manual-settlement-action";
import { Checkbox } from "@/core/components/ui/checkbox";
import { useToast } from "@/core/components/ui/use-toast";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import { useRouter } from "next/navigation";
import { useOptimistic, useTransition } from "react";

/**
 * 手動決済精算チェックボックス
 */
export default function ManualPaymentSettlementCheckbox({
  settlementId,
  isManual,
  disabled = false,
}: {
  settlementId: string;
  isManual: boolean;
  disabled?: boolean;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  // 手動精算フラグの楽観的状態管理
  const [optimisticIsManual, updateOptimisticIsManual] = useOptimistic(
    isManual,
    (_, newIsManual: boolean) => newIsManual,
  );

  // 手動精算フラグの切り替え処理
  async function handleToggle() {
    if (disabled) return;

    const newIsManual = !optimisticIsManual;

    startTransition(async () => {
      try {
        updateOptimisticIsManual(newIsManual);
        const result = await updateManualSettlementAction({
          id: settlementId,
          isManual: newIsManual,
        });

        if (!result.success) {
          toast({
            title: "手動精算フラグの更新に失敗しました",
            description: result.message,
            variant: "destructive",
          });
        }
      } catch {
        toast({
          title: "手動精算フラグの更新に失敗しました",
          description: errorMessages.SERVER_RESPONSE_ERROR,
          variant: "destructive",
        });
      } finally {
        router.refresh();
      }
    });
  }

  return (
    <Checkbox
      checked={optimisticIsManual}
      onCheckedChange={handleToggle}
      disabled={disabled || isPending}
    />
  );
}
