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
import { generateQrCode } from "@/core/lib/utils/qrcode";
import { QrCodeIcon, X } from "lucide-react";
import { use } from "react";
import { DownloadQrCodePng } from "./download-qr-code-png";

type Props = {
  label: string;
  value: string; // QRコード値にする値
  disabled?: boolean; // ボタンを無効にするかどうか
};

export default function GenerateMpmQrCodeButton({
  value,
  label,
  disabled,
}: Props) {
  // QRコードを生成
  const qrCode = use(generateQrCode(value));

  return (
    <>
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="outline" disabled={disabled}>
            MPM決済用QRコード生成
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
            <AlertDialogTitle>MPM決済用QRコード</AlertDialogTitle>
            <div>
              {/* 店舗名, 端末ID */}
              <p className="mb-5">{label}</p>
              {/* QRコード */}
              {qrCode && <img src={qrCode} alt="QR Code" />}
            </div>
          </AlertDialogHeader>
          <AlertDialogFooter>
            {/* ダウンロードボタン */}
            <DownloadQrCodePng elementId="qr-code" fileName="qrcode" />
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
