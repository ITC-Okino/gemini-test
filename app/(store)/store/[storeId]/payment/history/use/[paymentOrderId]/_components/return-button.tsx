"use client";

import { PaymentProcessingDialog } from "@/app/_components/payment/payment-processing-dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/core/components/ui/alert-dialog";
import { Button } from "@/core/components/ui/button";
import { useToast } from "@/core/components/ui/use-toast";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { returnPaymentAction } from "../_service/return-payment-action";

type Props = {
  paymentId: string;
  storeId: string;
};

/**
 * [概要]
 * 返金処理を実行するボタンコンポーネント
 *
 * [仕様]
 * - 返金処理実行時に確認ダイアログを表示
 * - 返金処理中はローディング表示
 * - 返金成功時はトースト通知を表示
 * - 返金失敗時はエラーメッセージをトースト通知
 *
 * @param props.paymentId - 返金対象の決済ID
 * @param props.storeId - 店舗ID
 */
export function ReturnButton({ paymentId, storeId }: Props) {
  const router = useRouter();
  const { toast } = useToast();

  const [isReturning, startReturningTransition] = useTransition();
  const [isOpen, setIsOpen] = useState(false);

  function returnPayment() {
    if (isReturning) return;
    startReturningTransition(async () => {
      try {
        // 返金処理を呼び出し
        const result = await returnPaymentAction({ storeId, paymentId });

        // 返金失敗時はエラーメッセージをトースト通知
        if (!result.ok) {
          const cause = result.cause;
          toast({
            title: cause.title || errorMessages.UnexpectedError,
            description:
              cause.description || errorMessages.SERVER_RESPONSE_ERROR,
            variant: "destructive",
          });
          return;
        }

        // 返金成功時はトースト通知を表示
        if (!result.data.isSuccess) {
          toast({
            title: "返金に失敗しました。",
            variant: "destructive",
          });
        }

        setIsOpen(false);
        router.refresh();
      } catch {
        toast({
          title: errorMessages.UnexpectedError,
          description: errorMessages.SERVER_RESPONSE_ERROR,
          variant: "destructive",
        });
      }
    });
  }

  return (
    <>
      <AlertDialog open={isOpen || isReturning} onOpenChange={setIsOpen}>
        <AlertDialogTrigger asChild>
          <Button
            variant="destructive"
            size="lg"
            className="w-full font-semibold"
            disabled={isReturning}
          >
            返金する
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>返金処理を開始します</AlertDialogTitle>
            <AlertDialogDescription>
              OKを押すとこの取引は返金処理を開始します。この操作を取り消すことはできません。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>キャンセル</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                returnPayment();
              }}
              disabled={isReturning}
            >
              OK
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <PaymentProcessingDialog open={isReturning} />
    </>
  );
}
