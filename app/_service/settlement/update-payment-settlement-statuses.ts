import { db } from "@/db";
import { paymentPeriodicMerchantSettlements } from "@/db/schema/payment-settlement";
import type { PaymentSettlementStatusType } from "@/db/schema/payment-settlement.enum";
import { and } from "drizzle-orm";
import { inArray } from "drizzle-orm";
import { eq } from "drizzle-orm";
import type { SettlementDailyDate } from "./settlement";

/**
 * 加盟店の精算ステータスを更新する。
 */
export async function updatePaymentSettlementStatuses({
  merchantIds,
  status,
  periodicDateFrom,
}: {
  merchantIds: string[];
  status: PaymentSettlementStatusType;
  periodicDateFrom: SettlementDailyDate;
}) {
  const periodicMerchants = await db
    .update(paymentPeriodicMerchantSettlements)
    .set({ status })
    .where(
      and(
        merchantIds.length === 1
          ? eq(paymentPeriodicMerchantSettlements.merchantId, merchantIds[0])
          : inArray(paymentPeriodicMerchantSettlements.merchantId, merchantIds),
        // NOTE: From が unique であるため to は検索対象としない
        eq(
          paymentPeriodicMerchantSettlements.settlementPeriodFrom,
          periodicDateFrom,
        ),
      ),
    );

  return { periodicMerchants };
}
