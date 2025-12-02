"use client";

import { ScanLine } from "lucide-react";
import { useStartPayment } from "../../../../_components/use-start-payment";

/**
 * QRコードのスキャンを開始するボタン
 */
export default function QRCodeScanButton() {
  const { startPayment } = useStartPayment({
    withScan: true,
  });

  return (
    <button
      className="flex flex-col items-center gap-2"
      onClick={() => startPayment("pay")}
    >
      <ScanLine className="h-8 w-8 text-primary" />
      <div className="text-center font-semibold text-xs">
        QRコード
        <br />
        読み取り
      </div>
    </button>
  );
}
