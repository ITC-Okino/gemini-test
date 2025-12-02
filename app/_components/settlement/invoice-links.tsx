"use client";

import { siteConfig } from "@/app/_config/site-config";
import { Button } from "@/core/components/ui/button";
import type { PaymentSettlementType } from "@/db/schema/payment-settlement.enum";
import { ExternalLink } from "lucide-react";

type Props = {
  activePaymentSettlementType: PaymentSettlementType; // 精算種別
  settlementAmount: number; // 精算金額
  paymentPeriodicMerchantSettlementId: string; // 加盟店別締め精算ID
};

/**
 * 請求書と支払い通知書のリンクを表示するコンポーネント
 */
export default function InvoiceLinks({
  activePaymentSettlementType,
  settlementAmount,
  paymentPeriodicMerchantSettlementId,
}: Props) {
  const isBilling = activePaymentSettlementType === "BILLING";

  const invoiceUrl = `/invoice/${paymentPeriodicMerchantSettlementId}`;

  const periodicPaymentCarryoverThreshold = Number(
    siteConfig.provider.settlement.periodicPaymentCarryoverThreshold,
  );

  // タイプが請求の場合は0円より大きいかつ支払い通知書の場合は1000円以上であること
  const isDisabled =
    (isBilling && settlementAmount <= 0) ||
    (!isBilling && settlementAmount < periodicPaymentCarryoverThreshold);

  return (
    <>
      {/* 支払い通知書リンク */}
      <Button
        variant="default"
        disabled={isBilling || isDisabled}
        onClick={() => {
          // 別タブで開く
          window.open(invoiceUrl, "_blank");
        }}
      >
        支払い通知書
        <ExternalLink className="ml-2 size-4" />
      </Button>

      {/* 請求書リンク */}
      <Button
        variant="default"
        disabled={!isBilling || isDisabled}
        onClick={() => {
          // 別タブで開く
          window.open(invoiceUrl, "_blank");
        }}
      >
        請求書
        <ExternalLink className="ml-2 size-4" />
      </Button>
    </>
  );
}
