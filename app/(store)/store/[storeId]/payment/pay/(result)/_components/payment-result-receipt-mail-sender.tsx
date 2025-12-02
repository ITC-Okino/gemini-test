"use client";

import { Button, buttonVariants } from "@/core/components/ui/button";
import { useToast } from "@/core/components/ui/use-toast";
import { useTransition } from "react";
import { sendPaymentReceiptEmailAction } from "../_service/send-payment-receipt-mail-action";

/**
 * レシートをメール送信するボタン。
 */
export function PaymentResultReceiptMailSender(props: {
  storeId: string;
  paymentId: string;
}) {
  const { toast } = useToast();
  const [isSending, startSendingTransition] = useTransition();

  async function send() {
    startSendingTransition(async () => {
      try {
        const result = await sendPaymentReceiptEmailAction({
          data: {
            storeId: props.storeId,
            paymentId: props.paymentId,
          },
        });

        if (!result.ok) {
          throw new Error("レシートのメール送信に失敗しました。");
        }

        toast({
          title: "レシートのメール送信が完了しました。",
        });
      } catch {
        toast({
          title: "レシートのメール送信に失敗しました。",
          variant: "destructive",
        });
      }
    });
  }

  return (
    <Button
      className={buttonVariants({ size: "lg" })}
      disabled={isSending}
      onClick={send}
    >
      レシートをメール送信
    </Button>
  );
}
