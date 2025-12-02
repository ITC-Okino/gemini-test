"use client";

import { reCreatePaymentSettlementAction } from "@/app/_service/settlement/re-create-payment-settlements-action";
import type { SettlementPeriodicDate } from "@/app/_service/settlement/settlement";
import { Button } from "@/core/components/ui/button";
import { useToast } from "@/core/components/ui/use-toast";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import type { PaymentSettlementStatusType } from "@/db/schema/payment-settlement.enum";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

/**
 * 精算データ再作成ボタン
 */
export default function ReCreatingPaymentSettlementButton({
  isLatest,
  merchantId,
  status,
  periodicDate,
}: {
  isLatest: boolean; // 最新の精算データかどうか
  merchantId: string;
  status: PaymentSettlementStatusType;
  periodicDate: SettlementPeriodicDate;
}) {
  // ルーター
  const router = useRouter();

  // トーストのメッセージ
  const { toast } = useToast();

  // 再作成中かどうかを管理する編数
  const [recreating, startRecreatingTransition] = useTransition();

  // 作成中
  const isProcessing = status === "PROCESSING";

  // 最新の精算データ以外 or 作成中の場合の場合は再作成不可
  const disabled = !isLatest || isProcessing || recreating;

  /** 再生成をリクエストするボタン */
  async function reCreate() {
    startRecreatingTransition(async () => {
      try {
        // 精算データ再作成
        await reCreatePaymentSettlementAction({
          merchantId,
          periodicDate,
        });

        // エラー時はトーストのメッセージをセット
      } catch {
        toast({
          title: "精算データの再作成のリクエストに失敗しました",
          description: errorMessages.SERVER_RESPONSE_ERROR,
          variant: "destructive",
        });

        // 再作成処理終了時はリフレッシュ
      } finally {
        await router.refresh();
      }
    });
  }

  return (
    <Button
      variant="outline"
      size="sm"
      className="flex items-center gap-2"
      disabled={disabled}
      onClick={reCreate}
    >
      再作成
    </Button>
  );
}
