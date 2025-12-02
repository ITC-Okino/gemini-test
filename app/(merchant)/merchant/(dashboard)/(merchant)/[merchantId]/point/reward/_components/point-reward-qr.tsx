import { ExternalLink, Loader2, QrCodeIcon, X } from "lucide-react";
import { use } from "react";

import { DownloadQrCodePng } from "@/app/_components/qrcode/download-qr-code-png";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/core/components/ui/alert-dialog";
import { Button } from "@/core/components/ui/button";
import { Card } from "@/core/components/ui/card";
import { generateQrCode } from "@/core/lib/utils/qrcode";
import Link from "next/link";

type Props = {
  merchantId: string;
  merchantName: string;
  url: string;
};

/**
 * [概要]
 * 加盟店で交換できるポイント交換商品のリンクとQRコードを表示するコンポーネント
 */
export default function PointRewardQr(props: Props) {
  // QRコードを生成
  const qrCode = use(generateQrCode(props.url));

  return (
    <Card className="flex max-w-xl flex-col gap-4 p-6">
      {/* カードタイトル */}
      <div>
        <span>{props.merchantName}</span>
        <span>で使えるポイント交換商品</span>
      </div>

      <Link
        target="_blank"
        href={props.url}
        prefetch={false}
        className="flex items-center break-all text-sm"
      >
        {props.url}
        <ExternalLink className="ml-1 size-4" />
      </Link>

      {/* QRコード生成ボタン */}
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="outline" size="sm" className="w-fit">
            QRコード生成
            <QrCodeIcon className="ml-2 inline-block h-4 w-4" />
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          {/* 閉じるボタン */}
          <AlertDialogCancel className="absolute top-4 right-4">
            <X className="size-4" />
            <span className="sr-only">Close</span>
          </AlertDialogCancel>
          <AlertDialogHeader id="qr-code">
            <AlertDialogTitle>
              {props.merchantName}で使えるポイント交換商品
            </AlertDialogTitle>
            <div>
              {/* URL */}
              <p className="mb-5">{props.url}</p>
              {/* QRコード */}
              {qrCode ? (
                <img
                  src={qrCode}
                  alt="QR Code"
                  className="mx-auto"
                  id="qr-code"
                />
              ) : (
                <div className="flex items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin" />
                </div>
              )}
            </div>
          </AlertDialogHeader>
          <AlertDialogFooter>
            {/* ダウンロードボタン */}
            <DownloadQrCodePng elementId="qr-code" fileName="qrcode" />
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
