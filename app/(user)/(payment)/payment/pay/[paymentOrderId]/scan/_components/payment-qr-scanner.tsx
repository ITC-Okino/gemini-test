"use client";

import QRcodeScanner from "@/core/components/qrcode-scanner";
import { useToast } from "@/core/components/ui/use-toast";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import { terminalIdSchema } from "@/core/lib/valibot/schemas/settlement";
import { useRouter } from "next/navigation";
import type QrScanner from "qr-scanner";
import { useTransition } from "react";
import { safeParse } from "valibot";
import { isActiveStoreByTerminalIdAction } from "../_service/is-active-store-by-terminal-id-action";

type Props = {
  paymentOrderId: string;
};

/**
 * 決済QRコードを読み取るコンポーネント
 */
export default function PaymentQrScanner({ paymentOrderId }: Props) {
  const router = useRouter();
  const { toast } = useToast();

  // スキャン中かどうかを管理する
  const [isScanning, startScanning] = useTransition();

  /** スキャン結果を受け取る関数 */
  function onScan(result: QrScanner.ScanResult) {
    startScanning(async () => {
      try {
        const rawData = result.data;
        const safeTerminalId = safeParse(terminalIdSchema, rawData);

        // QRコードから取得できた値が不正な場合
        if (!safeTerminalId.success) {
          toast({
            title: "無効なQRコードです",
            description: "決済用のQRコードを読み取ってください",
            variant: "destructive",
          });
          return;
        }

        // 有効な店舗が存在するかどうかを確認する
        const isActiveStore = await isActiveStoreByTerminalIdAction(
          safeTerminalId.output,
        );

        // 予期せぬエラーが発生した場合
        if (!isActiveStore.ok) {
          const cause = isActiveStore.cause;
          toast({
            title: cause.title || errorMessages.UnexpectedError,
            description:
              cause.description || "QRコードを再度読み取ってください",
            variant: "destructive",
          });
          return;
        }

        // 有効な店舗が存在しない場合
        if (!isActiveStore.data) {
          toast({
            title: "無効な店舗です。",
            description: "店舗担当者にお問い合わせください。",
            variant: "destructive",
          });
          return;
        }

        // 有効な店舗が存在する場合、店舗IDをもとに決済ページへリダイレクトする
        const terminalId = safeTerminalId.output;
        router.push(`/payment/pay/${paymentOrderId}/scan/${terminalId}`);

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
