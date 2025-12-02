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
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { applyPaymentRewardCouponAction } from "../_service/apply-payment-reward-coupon-action";

type Props = {
  storeId: string;
  paymentId: string;
  paymentOrderId: string;
  userId: string;
};

/**
 * クーポンを利用済みにするボタンを表示するコンポーネント。
 */
export function PaymentCouponConfirmButtons({
  storeId,
  paymentId,
  paymentOrderId,
  userId,
}: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const [isPaying, startPayTransition] = useTransition();

  function useCoupon() {
    startPayTransition(async () => {
      const result = await applyPaymentRewardCouponAction({
        paymentId,
        paymentOrderId,
        storeId,
        userId,
      }).catch(() => null);

      // エラーの場合はエラーメッセージを表示
      if (!result || !result.ok) {
        const cause = result?.cause;
        return void toast({
          title: cause?.title || errorMessages.UnexpectedError,
          description: cause?.description || "再度お試しください。",
          variant: "destructive",
        });
      }
      return router.replace(`/store/${storeId}/payment/coupon/result`);
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button className="w-full" disabled={isPaying}>
            <span>クーポンを利用済みにする</span>
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>クーポンを利用済みにします</AlertDialogTitle>
            <AlertDialogDescription>
              OKを押すとこのクーポンは利用済みとなり、その操作を取り消すことはできません。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>キャンセル</AlertDialogCancel>
            <AlertDialogAction onClick={useCoupon}>
              <ButtonLoader loading={isPaying} />
              OK
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Button
        className="w-full"
        variant="secondary"
        onClick={() => router.back()}
        disabled={isPaying}
      >
        <span>キャンセル</span>
      </Button>
    </div>
  );
}
