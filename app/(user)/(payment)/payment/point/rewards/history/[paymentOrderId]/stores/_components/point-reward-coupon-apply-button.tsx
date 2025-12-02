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
import { useToast } from "@/core/components/ui/use-toast";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { applyPaymentRewardCouponAction } from "../../_service/apply-payment-reward-coupon-action";

type Props = {
  paymentOrderId: string;
  selectedStore: {
    id: string;
    name: string;
  } | null;
};

/**
 * ポイント交換商品利用済みクーポン適用ボタン
 */
export function PointRewardCouponApplyButton({
  paymentOrderId,
  selectedStore,
}: Props) {
  const router = useRouter();
  const { toast } = useToast();

  const [isApplying, startApplyingTransition] = useTransition();

  async function applyCoupon() {
    startApplyingTransition(async () => {
      try {
        if (!selectedStore) {
          throw new Error("店舗が選択されていません");
        }
        const result = await applyPaymentRewardCouponAction({
          paymentOrderId,
          storeId: selectedStore.id,
        });
        if (!result.ok) {
          toast({
            title: result.cause.title || "クーポンの利用に失敗しました。",
            variant: "destructive",
          });
          return;
        }
        toast({ title: "クーポンを利用しました。" });
        router.replace(`/payment/point/rewards/history/${paymentOrderId}`);
      } catch {
        toast({
          title: "クーポンの利用に失敗しました。",
          description: errorMessages.SERVER_RESPONSE_ERROR,
          variant: "destructive",
        });
      }
    });
  }

  return (
    <div className="fixed right-0 bottom-0 left-0 m-auto w-full max-w-2xl">
      <div className="flex flex-col gap-6 pb-6">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button disabled={!selectedStore} size="lg" className="w-full">
              次へ
            </Button>
          </AlertDialogTrigger>

          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {selectedStore?.name}でクーポンを利用します
              </AlertDialogTitle>
              <AlertDialogDescription>
                OKを押すとこのクーポンは利用済みとなり、その操作を取り消すことはできません。
              </AlertDialogDescription>
            </AlertDialogHeader>

            <AlertDialogFooter>
              <AlertDialogCancel>キャンセル</AlertDialogCancel>
              <AlertDialogAction onClick={applyCoupon} disabled={isApplying}>
                OK
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <Button
          className="w-full"
          size="lg"
          variant="secondary"
          onClick={() => {
            router.replace(`/payment/point/rewards/history/${paymentOrderId}`);
          }}
        >
          キャンセル
        </Button>
      </div>
    </div>
  );
}
