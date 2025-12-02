"use client";

import QRcodeScanner from "@/core/components/qrcode-scanner";
import { useToast } from "@/core/components/ui/use-toast";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import { cardTokenSchema } from "@/core/lib/valibot/schemas/settlement";
import { useRouter } from "next/navigation";
import type QrScanner from "qr-scanner";
import { useTransition } from "react";
import { safeParse } from "valibot";
import { getPaymentOrderAction } from "../_service/get-payment-order-action";

type Props = {
  storeId: string;
  volume: number;
  confirmPath: string;
};

/**
 * 決済QRコードを読み取るコンポーネント
 */
export default function PaymentCPMQrScanner({
  storeId,
  volume,
  confirmPath,
}: Props) {
  const router = useRouter();
  const { toast } = useToast();

  // スキャン中かどうかを管理する
  const [isScanning, startScanning] = useTransition();

  /** スキャン結果を受け取る関数 */
  function onScan(result: QrScanner.ScanResult) {
    startScanning(async () => {
      try {
        const rawData = result.data;
        const safeCardToken = safeParse(cardTokenSchema, rawData);

        // QRコードから取得できた値が不正な場合
        if (!safeCardToken.success) {
          toast({
            title: "無効なQRコードです",
            description: "決済用のQRコードを読み取ってください",
            variant: "destructive",
          });
          return;
        }

        // カードトークンを取得する
        const cardToken = safeCardToken.output;
        const paymentOrder = await getPaymentOrderAction({
          storeId,
          cardToken,
        }).catch(() => null);

        // 決済用のQRコードを読み取る
        if (!paymentOrder || !paymentOrder.ok) {
          const cause = paymentOrder?.cause;
          toast({
            title: cause?.title || errorMessages.UnexpectedError,
            description: cause?.description,
            variant: "destructive",
          });
          return;
        }

        // すでに決済済みのQRコードの場合
        if (paymentOrder.data.isPaid) {
          toast({
            title: "すでに決済済みのQRコードです",
            description: "QRコードを再度読み取ってください",
            variant: "destructive",
          });
          return;
        }

        // QRコードの有効期限が切れている場合
        if (paymentOrder.data.isExpired) {
          toast({
            title: "QRコードの有効期限が切れています",
            description: "QRコードを再度読み取ってください",
            variant: "destructive",
          });
          return;
        }

        // 決済ページへリダイレクトする
        const searchParams = new URLSearchParams();
        searchParams.set("volume", volume.toString());
        searchParams.set("cardToken", cardToken);
        router.replace(
          `/store/${storeId}/payment${confirmPath}?${searchParams.toString()}`,
        );

        // ↓ 予期せぬエラーの場合
      } catch {
        toast({
          title: "QRコードを読み取りに失敗しました",
          description: "QRコードを再度読み取ってください",
          variant: "destructive",
        });
      }
    });
  }

  return <QRcodeScanner onScan={onScan} isScanning={isScanning} />;
}
