"use client";

import QRcodeScanner from "@/core/components/qrcode-scanner";
import { useToast } from "@/core/components/ui/use-toast";
import { cuidSchema } from "@/core/lib/valibot/schemas/basic";
import { useRouter } from "next/navigation";
import type QrScanner from "qr-scanner";
import { useTransition } from "react";
import { safeParse } from "valibot";

/**
 * ポイントイベントQRコードを読み取るコンポーネント
 */
export default function PointEventQRScanner() {
  const router = useRouter();
  const { toast } = useToast();

  // スキャン中かどうかを管理する
  const [isScanning, startScanning] = useTransition();

  /** スキャン結果を受け取る関数 */
  function onScan(result: QrScanner.ScanResult) {
    startScanning(async () => {
      try {
        // ポイントイベントIDを検証する
        const maybePointEventId = result.data.split("/").pop();
        const safePointEventIdResult = safeParse(cuidSchema, maybePointEventId);

        // QRコードから取得できた値が不正な場合
        if (!safePointEventIdResult.success) {
          toast({
            title: "無効なQRコードです",
            description: "ポイントイベント専用のQRコードを読み取ってください",
            variant: "destructive",
          });
          return;
        }

        // ポイントイベントIDをもとに取得ページへリダイレクトする
        const pointEventId = safePointEventIdResult.output;
        router.replace(`/payment/point/event/${pointEventId}`);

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
