"use client";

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
import { ButtonLoader } from "@/core/components/ui/button-loader";
import { useToast } from "@/core/components/ui/use-toast";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { chargeCancelPaymentAction } from "../_service/charge-cancel-payment-action";

type Props = {
  paymentId: string;
  storeId: string;
};

/**
 * [概要]
 * チャージ取消処理を実行するボタンコンポーネント
 *
 * [仕様]
 * - チャージ取消処理実行時に確認ダイアログを表示
 * - チャージ取消処理中はローディング表示
 * - チャージ取消成功時はトースト通知を表示
 * - チャージ取消失敗時はエラーメッセージをトースト通知
 *
 * @param props.paymentId - チャージ取消対象の決済ID
 * @param props.storeId - 店舗ID
 */
export function ChargeCancelButton({ paymentId, storeId }: Props) {
  const { toast } = useToast();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isOpen, setIsOpen] = useState(false);

  function returnPayment() {
    if (isPending) return;
    startTransition(async () => {
      try {
        // チャージ取消処理を呼び出し
        const result = await chargeCancelPaymentAction({ storeId, paymentId });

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

        // チャージ取消失敗時はトースト通知を表示
        if (!result.data.isSuccess) {
          toast({
            title: "チャージ取り消しに失敗しました。",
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
    <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
      <AlertDialogTrigger asChild>
        <Button
          variant="destructive"
          size="lg"
          className="w-full font-semibold"
          disabled={isPending}
        >
          {isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
          チャージを取り消す
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>チャージ取り消し処理を開始します</AlertDialogTitle>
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
            disabled={isPending}
          >
            <ButtonLoader loading={isPending} />
            OK
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
