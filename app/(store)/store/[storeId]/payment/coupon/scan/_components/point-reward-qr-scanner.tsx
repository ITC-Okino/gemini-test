"use client";

import QRcodeScanner from "@/core/components/qrcode-scanner";
import { useToast } from "@/core/components/ui/use-toast";
import { cuidSchema } from "@/core/lib/valibot/schemas/basic";
import { useRouter } from "next/navigation";
import type QrScanner from "qr-scanner";
import { useTransition } from "react";
import { safeParse } from "valibot";

type Props = {
  storeId: string;
};

/**
 * ポイント交換履歴（クーポン・体験）QRコードを読み取るコンポーネント
 */
export default function PointRewardQRScanner({ storeId }: Props) {
  const router = useRouter();
  const { toast } = useToast();

  // スキャン中かどうかを管理する
  const [isScanning, startScanning] = useTransition();

  /** スキャン結果を受け取る関数 */
  function onScan(result: QrScanner.ScanResult) {
    startScanning(async () => {
      try {
        // ポイント交換時のpaymentOrderIdを検証する
        const maybePaymentOrderId = result.data.split("/").pop();
        const safePaymentOrderIdResult = safeParse(
          cuidSchema,
          maybePaymentOrderId,
        );

        // QRコードから取得できた値が不正な場合
        if (!safePaymentOrderIdResult.success) {
          toast({
            title: "無効なQRコードです",
            description: "ポイント交換履歴専用のQRコードを読み取ってください",
            variant: "destructive",
          });
          return;
        }

        // ポイント交換時のpaymentOrderIdをもとに取得ページへリダイレクトする
        const paymentOrderId = safePaymentOrderIdResult.output;
        const searchParams = new URLSearchParams();
        searchParams.set("paymentOrderId", paymentOrderId);
        router.replace(
          `/store/${storeId}/payment/coupon/confirm?${searchParams.toString()}`,
        );

        // ↓ 予期せぬエラーの場合
      } catch {
        toast({
          title: "QRコードを読み取りに失敗しました",
          variant: "destructive",
        });
        return;
      }
    });
  }

  return <QRcodeScanner onScan={onScan} isScanning={isScanning} />;
}
