"use client";

import { PaymentProcessingDialog } from "@/app/_components/payment/payment-processing-dialog";
import { Button } from "@/core/components/ui/button";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { payCPMAction } from "../_service/pay-cpm-action";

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
  const [isPaying, startPayTransition] = useTransition();
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>();

  function pay() {
    if (isPaying || hasError) return;
    startPayTransition(async () => {
      const result = await payCPMAction(props).catch(() => null);

      if (!result || !result.ok) {
        const cause = result?.cause;
        setHasError(true);
        setErrorMessage(cause?.title);
        return;
      }

      if (result.data.hasTimeout) {
        setHasError(true);
        setErrorMessage(undefined);
        return;
      }

      const resultPath = result.data.isSuccess ? "success" : "error";
      return router.replace(
        `/store/${props.storeId}/payment/pay/${result.data.paymentOrderId}/${resultPath}`,
      );
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <Button className="w-full" onClick={pay} disabled={isPaying}>
        <span>決済を確定する</span>
      </Button>

      <Button
        className="w-full"
        variant="outline"
        onClick={() => router.back()}
        disabled={isPaying}
      >
        <span>決済金額を再入力</span>
      </Button>

      <PaymentProcessingDialog
        open={isPaying || hasError}
        failed={hasError}
        failedMessage={errorMessage}
        fallbackButtonText="決済トップへ"
        fallbackPath={`/store/${props.storeId}`}
      />
    </div>
  );
}
