"use client";

import { Button } from "@/core/components/ui/button";
import { QrCode, ScanLine } from "lucide-react";
import { useStartPayment } from "../../../_components/use-start-payment";

export function HomeUserBalanceActionButtons() {
  const {
    startPayment: startScanPayment,
    isStartingPayment: isStartingScanPayment,
  } = useStartPayment({ withScan: true });
  const {
    startPayment: startQrPayment,
    isStartingPayment: isStartingQrPayment,
  } = useStartPayment({ withScan: false });

  return (
    <div className="flex gap-4">
      <Button
        className="flex w-full gap-2 font-semibold text-sm"
        variant="secondary"
        disabled={isStartingScanPayment || isStartingQrPayment}
        onClick={() => startScanPayment("pay")}
      >
        <ScanLine className="size-4" />
        スキャン
      </Button>

      <Button
        className="flex w-full gap-2 font-semibold text-sm"
        variant="secondary"
        disabled={isStartingScanPayment || isStartingQrPayment}
        onClick={() => startQrPayment("pay")}
      >
        <QrCode className="size-4" />
        バーコード
      </Button>
    </div>
  );
}
