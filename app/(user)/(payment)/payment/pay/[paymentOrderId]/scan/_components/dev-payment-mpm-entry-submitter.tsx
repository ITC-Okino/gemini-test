"use client";

import { Button } from "@/core/components/ui/button";
import { Input } from "@/core/components/ui/input";
import { ArrowRightIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

type Props = {
  environment: string;
  paymentOrderId: string;
};

/**
 * 開発用で MPM の支払いページへ遷移する入力欄
 */
export function DevPaymentMPMEntrySubmitter({
  environment,
  paymentOrderId,
}: Props) {
  if (environment !== "development") {
    throw new Error("This component is only available in development mode");
  }

  const router = useRouter();
  const [terminalId, setTerminalId] = useState<string | null>(null);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        router.push(`/payment/pay/${paymentOrderId}/scan/${terminalId}`);
      }}
      className="flex flex-nowrap gap-2"
    >
      <Input
        className="h-8"
        placeholder="店舗端末ID（開発専用）"
        value={terminalId || ""}
        onChange={(event) => setTerminalId(event.target.value)}
      />
      <Button className="h-8 w-8" type="submit" variant="secondary" size="icon">
        <ArrowRightIcon className="h-4 w-4" />
      </Button>
    </form>
  );
}
