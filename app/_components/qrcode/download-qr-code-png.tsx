"use client";

import { AlertDialogAction } from "@/core/components/ui/alert-dialog";
import { DownloadIcon } from "lucide-react";

type DownloadQrCodePngProps = {
  elementId: string;
  fileName: string;
};

export function DownloadQrCodePng({
  elementId,
  fileName,
}: DownloadQrCodePngProps) {
  function handleDownloadQrCode() {
    if (elementId) {
      const element = document.getElementById(elementId);
      if (element) {
        try {
          // img要素を取得
          const qrImage = element.querySelector("img");
          if (!qrImage) {
            return;
          }

          // 画像のsrc属性から直接PNGデータを取得
          const dataUrl = qrImage.src;

          // ダウンロードリンクを作成
          const link = document.createElement("a");
          link.download = `${fileName}.png`;
          link.href = dataUrl;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        } catch {
          // エラーは無視
        }
      }
    }
  }

  return (
    <AlertDialogAction
      variant="default"
      onClick={(e) => {
        e.preventDefault();
        handleDownloadQrCode();
      }}
    >
      ダウンロード
      <DownloadIcon className="ml-2 size-4" />
    </AlertDialogAction>
  );
}
