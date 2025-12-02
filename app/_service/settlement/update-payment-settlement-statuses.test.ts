import { DateTime } from "@/core/lib/date";
import { db } from "@/db";
import { paymentPeriodicMerchantSettlements } from "@/db/schema/payment-settlement";
import { PaymentSettlementStatusEnum } from "@/db/schema/payment-settlement.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestPaymentPeriodicMerchantSettlement } from "@/tests/generators/generate-test-payment-periodic-merchant-settlement";
import { randNumber } from "@ngneat/falso";
import { and, eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { updatePaymentSettlementStatuses } from "./update-payment-settlement-statuses";

describe("updatePaymentSettlementStatuses", async () => {
  // テスト用加盟店を作成
  const testMerchant = await generateTestMerchant();
  const testMerchantId = testMerchant.id;

  const testPaymentPeriodicMerchantSettlementDate = DateTime.fromObject({
    year: randNumber({ min: 1975, max: 2025 }),
    month: randNumber({ min: 1, max: 12 }),
  }).toFormat("yyyyMM");

  const testPaymentPeriodicMerchantSettlement =
    await generateTestPaymentPeriodicMerchantSettlement({
      merchantId: testMerchantId,
      status: PaymentSettlementStatusEnum.PROCESSING,
      settlementDate: testPaymentPeriodicMerchantSettlementDate,
    });

  const testPaymentPeriodicMerchantSettlementPeriodFrom =
    testPaymentPeriodicMerchantSettlement.settlementPeriodFrom;

  it("単一の加盟店月次精算ステータスが正しく更新されること", async () => {
    const newStatus = PaymentSettlementStatusEnum.SUCCESS;

    // ステータス更新
    await updatePaymentSettlementStatuses({
      merchantIds: [testMerchantId],
      status: newStatus,
      periodicDateFrom: testPaymentPeriodicMerchantSettlementPeriodFrom,
    });

    // 精算データ取得
    const updatedSettlementResult = await db
      .select()
      .from(paymentPeriodicMerchantSettlements)
      .where(
        and(
          eq(paymentPeriodicMerchantSettlements.merchantId, testMerchantId),
          eq(
            paymentPeriodicMerchantSettlements.settlementPeriodFrom,
            testPaymentPeriodicMerchantSettlementPeriodFrom,
          ),
        ),
      )
      .limit(1);

    expect(updatedSettlementResult.length).toBe(1);
    const updatedSettlement = updatedSettlementResult[0];
    expect(updatedSettlement).toBeDefined();
    expect(updatedSettlement?.status).toBe(newStatus);
    expect(updatedSettlement?.settlementPeriodFrom).toBe(
      testPaymentPeriodicMerchantSettlementPeriodFrom,
    );
  });
});
