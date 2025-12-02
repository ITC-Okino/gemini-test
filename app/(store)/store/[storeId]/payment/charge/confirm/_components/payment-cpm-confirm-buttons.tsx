"use client";

import { Button } from "@/core/components/ui/button";
import { useToast } from "@/core/components/ui/use-toast";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { chargeCPMAction } from "../_service/charge-cpm-action";

type Props = {
  storeId: string;
  volume: number;
  cardToken: string;
};

/**
 * 決済を確定するボタンと決済金額を再入力するボタンを表示するコンポーネント。
 */
export function PaymentCPMConfirmButtons(props: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const [isPaying, startPayTransition] = useTransition();

  function charge() {
    startPayTransition(async () => {
      const result = await chargeCPMAction(props).catch(() => null);

      if (!result || !result.ok) {
        const cause = result?.cause;
        return void toast({
          title: cause?.title || errorMessages.UnexpectedError,
          description: cause?.description || "再度お試しください。",
          variant: "destructive",
        });
      }

      const resultPath = result.data.isSuccess ? "success" : "error";
      return router.replace(
        `/store/${props.storeId}/payment/charge/${result.data.paymentOrderId}/${resultPath}`,
      );
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <Button className="w-full" onClick={charge} disabled={isPaying}>
        <span>チャージを確定する</span>
      </Button>

      <Button
        className="w-full"
        variant="outline"
        onClick={() => router.back()}
        disabled={isPaying}
      >
        <span>チャージ金額を再入力</span>
      </Button>
    </div>
  );
}
