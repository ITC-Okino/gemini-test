"use client";

import { siteConfig } from "@/app/_config/site-config";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/core/components/ui/alert-dialog";
import { Button, buttonVariants } from "@/core/components/ui/button";
import { useToast } from "@/core/components/ui/use-toast";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { applyPaymentRewardCouponAction } from "../_service/apply-payment-reward-coupon-action";
import { checkStoreAndMerchantValidityAction } from "../_service/check-store-and-merchant-validity-action";

/**
 * ポイント交換商品利用済みクーポン適用ボタン
 */
export function PointRewardCouponApplyButton({
  paymentOrderId,
  store,
}: {
  paymentOrderId: string;
  store: {
    id: string;
    name: string;
  } | null; // クーポン利用店舗
}) {
  const router = useRouter();
  const { toast } = useToast();

  // クーポン利用中かどうかのチェック
  const [isApplying, startApplyingTransition] = useTransition();

  // ダイアログの表示状態
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // クーポン利用ボタンクリック時の処理
  async function handleButtonClick() {
    // チェック関数を実行
    try {
      // 店舗・加盟店の有効性チェック
      const result = await checkStoreAndMerchantValidityAction(paymentOrderId);

      if (result.ok && result.isValid) {
        // 有効な場合はダイアログを開く
        setIsDialogOpen(true);
      } else {
        // 無効な場合は店舗無効エラーページにリダイレクト
        router.push(`/payment/point/rewards/history/${paymentOrderId}/error`);
      }
    } catch {
      toast({
        title: "エラーが発生しました",
        description: "店舗・加盟店の有効性チェックに失敗しました。",
        variant: "destructive",
      });
    }
  }

  async function applyCoupon() {
    startApplyingTransition(async () => {
      try {
        // メモ：storeがnullの場合はdisabledになるため実行されることはない
        if (!store) {
          throw new Error("利用店舗が指定されていません");
        }
        const result = await applyPaymentRewardCouponAction({
          paymentOrderId,
          storeId: store.id,
        });

        if (!result.ok) {
          toast({
            title: result.cause.title || "クーポンの利用に失敗しました。",
            variant: "destructive",
          });
          return;
        }

        router.refresh();
        toast({ title: "クーポンを利用しました。" });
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
    <>
      {
        // QRの場合はQR画面に遷移させる
        siteConfig.couponMode === "qr" ? (
          <Link
            href={`/payment/point/rewards/history/${paymentOrderId}/qr`}
            className={buttonVariants()}
          >
            クーポンを利用する
          </Link>
        ) : // もぎりかつ利用店舗がすべての場合は選択画面に遷移させる
        siteConfig.couponMode !== "qr" && !store ? (
          <Link
            href={`/payment/point/rewards/history/${paymentOrderId}/stores`}
            className={buttonVariants()}
          >
            クーポンを利用する
          </Link>
        ) : (
          // その他（もぎりかつ利用店舗が指定されている場合）
          <>
            <Button disabled={isApplying || !store} onClick={handleButtonClick}>
              クーポンを利用する
            </Button>

            <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    {/* メモ：storeがnullの場合はdisabledになるため表示されることはない */}
                    {store?.name}でクーポンを利用します
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    OKを押すとこのクーポンは利用済みとなり、その操作を取り消すことはできません。
                  </AlertDialogDescription>
                </AlertDialogHeader>

                <AlertDialogFooter>
                  <AlertDialogCancel>キャンセル</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={applyCoupon}
                    disabled={isApplying || !store}
                  >
                    OK
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </>
        )
      }
    </>
  );
}
