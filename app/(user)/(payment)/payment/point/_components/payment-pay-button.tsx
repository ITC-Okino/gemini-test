"use client";

import LinkCardItem from "@/app/(user)/_components/link-card-item";
import { JapaneseYen } from "lucide-react";
import { useStartPayment } from "../../../../_components/use-start-payment";

/**
 * ポイントを支払いに使うボタン
 */
export default function PaymentPayButton() {
  const { startPayment, isStartingPayment } = useStartPayment();

  return (
    <LinkCardItem
      label="支払い"
      icon={JapaneseYen}
      disabled={isStartingPayment}
      onClick={() => startPayment("pay")}
    />
  );
}
