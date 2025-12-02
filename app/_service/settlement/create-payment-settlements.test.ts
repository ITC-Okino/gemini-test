import { DateTime } from "@/core/lib/date";
import { db, paymentSettlements, paymentTransactions, payments } from "@/db";
import {
  paymentDailyMerchantSettlements,
  paymentDailyMerchantStoreSettlements,
  paymentPeriodicMerchantSettlements,
  paymentPeriodicMerchantStoreSettlements,
} from "@/db/schema/payment-settlement";
import { PaymentSettlementStatusEnum } from "@/db/schema/payment-settlement.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { randNumber } from "@ngneat/falso";
import { and, eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { createPaymentSettlements } from "./create-payment-settlements";

describe("createPaymentSettlements", async () => {
  // テストデータのセットアップ
  const testDate = DateTime.fromObject({
    year: randNumber({ min: 1975, max: 2025 }),
    month: randNumber({ min: 1, max: 12 }),
    day: randNumber({ min: 1, max: 28 }),
  });

  // テスト日付
  const testDailyDate = testDate.toFormat("yyyyMMdd");
  const testDailyJSDate = testDate.toJSDate();
  const testPeriodicDate = {
    from: testDate.startOf("month").toFormat("yyyyMMdd"),
    to: testDate.endOf("month").toFormat("yyyyMMdd"),
  };

  // テスト用の加盟店と店舗を作成
  const testMerchant = await generateTestMerchant();
  const testMerchantStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
  });

  // テスト用の決済データを作成
  const testPayments = await db
    .insert(payments)
    .values(
      Array.from({ length: 24 }, () => ({
        type: "ACTIVATE" as const,
        status: "SUCCESS" as const,
        merchantId: testMerchant.id,
        merchantStoreId: testMerchantStore.id,
        price: 0,
      })),
    )
    .returning({ id: payments.id });

  // テスト用の決済トランザクションデータを作成
  const testPaymentTransactions = await db
    .insert(paymentTransactions)
    .values(
      testPayments.map((payment) => ({
        paymentId: payment.id,
        type: "VALUE" as const,
        status: "SUCCESS" as const,
        orderNo: "1234567890",
        reqNo: "1234567890",
      })),
    )
    .returning({ id: paymentTransactions.id });

  // テスト用の決済精算データを作成
  await db.insert(paymentSettlements).values([
    // 通常決済（加盟店情報なし）
    {
      paymentTransactionId: testPaymentTransactions[0].id,
      settlementAt: testDailyJSDate,
      chargeAmount: 1000,
      chargeFee: 100,
      chargeFeeConsumptionTax: 10,
    },
    // 通常決済（加盟店のみ）
    {
      paymentTransactionId: testPaymentTransactions[1].id,
      settlementAt: testDailyJSDate,
      merchantId: testMerchant.id,
      chargeAmount: 1000,
      chargeFee: 100,
      chargeFeeConsumptionTax: 10,
    },
    // 通常決済（加盟店と店舗）
    {
      paymentTransactionId: testPaymentTransactions[2].id,
      settlementAt: testDailyJSDate,
      merchantId: testMerchant.id,
      merchantStoreId: testMerchantStore.id,
      chargeAmount: 1000,
      chargeFee: 100,
      chargeFeeConsumptionTax: 10,
    },

    // 支払い（加盟店情報なし）
    {
      paymentTransactionId: testPaymentTransactions[3].id,
      settlementAt: testDailyJSDate,
      paymentAmount: 1000,
      paymentFee: 100,
      paymentFeeConsumptionTax: 10,
    },
    // 支払い（加盟店のみ）
    {
      paymentTransactionId: testPaymentTransactions[4].id,
      settlementAt: testDailyJSDate,
      merchantId: testMerchant.id,
      paymentAmount: 1000,
      paymentFee: 100,
      paymentFeeConsumptionTax: 10,
    },
    // 支払い（加盟店と店舗）
    {
      paymentTransactionId: testPaymentTransactions[5].id,
      settlementAt: testDailyJSDate,
      merchantId: testMerchant.id,
      merchantStoreId: testMerchantStore.id,
      paymentAmount: 1000,
      paymentFee: 100,
      paymentFeeConsumptionTax: 10,
    },

    // 決済キャンセル（加盟店情報なし）
    {
      paymentTransactionId: testPaymentTransactions[6].id,
      settlementAt: testDailyJSDate,
      paymentCancelAmount: 1000,
      paymentCancelFee: 100,
      paymentCancelFeeConsumptionTax: 10,
    },
    // 決済キャンセル（加盟店のみ）
    {
      paymentTransactionId: testPaymentTransactions[7].id,
      settlementAt: testDailyJSDate,
      merchantId: testMerchant.id,
      paymentCancelAmount: 1000,
      paymentCancelFee: 100,
      paymentCancelFeeConsumptionTax: 10,
    },
    // 決済キャンセル（加盟店と店舗）
    {
      paymentTransactionId: testPaymentTransactions[8].id,
      settlementAt: testDailyJSDate,
      merchantId: testMerchant.id,
      merchantStoreId: testMerchantStore.id,
      paymentCancelAmount: 1000,
      paymentCancelFee: 100,
      paymentCancelFeeConsumptionTax: 10,
    },

    // チャージキャンセル（加盟店情報なし）
    {
      paymentTransactionId: testPaymentTransactions[9].id,
      settlementAt: testDailyJSDate,
      chargeCancelAmount: 1000,
      chargeCancelFee: 100,
      chargeCancelFeeConsumptionTax: 10,
    },
    // チャージキャンセル（加盟店のみ）
    {
      paymentTransactionId: testPaymentTransactions[10].id,
      settlementAt: testDailyJSDate,
      merchantId: testMerchant.id,
      chargeCancelAmount: 1000,
      chargeCancelFee: 100,
      chargeCancelFeeConsumptionTax: 10,
    },
    // チャージキャンセル（加盟店と店舗）
    {
      paymentTransactionId: testPaymentTransactions[11].id,
      settlementAt: testDailyJSDate,
      merchantId: testMerchant.id,
      merchantStoreId: testMerchantStore.id,
      chargeCancelAmount: 1000,
      chargeCancelFee: 100,
      chargeCancelFeeConsumptionTax: 10,
    },

    // ポイント支払い（加盟店情報なし）
    {
      paymentTransactionId: testPaymentTransactions[12].id,
      settlementAt: testDailyJSDate,
      pointPaymentAmount: 1000,
      pointPaymentFee: 100,
    },
    // ポイント支払い（加盟店のみ）
    {
      paymentTransactionId: testPaymentTransactions[13].id,
      settlementAt: testDailyJSDate,
      merchantId: testMerchant.id,
      pointPaymentAmount: 1000,
      pointPaymentFee: 100,
    },
    // ポイント支払い（加盟店と店舗）
    {
      paymentTransactionId: testPaymentTransactions[14].id,
      settlementAt: testDailyJSDate,
      merchantId: testMerchant.id,
      merchantStoreId: testMerchantStore.id,
      pointPaymentAmount: 1000,
      pointPaymentFee: 100,
    },

    // ポイント支払いキャンセル（加盟店情報なし）
    {
      paymentTransactionId: testPaymentTransactions[15].id,
      settlementAt: testDailyJSDate,
      pointPaymentCancelAmount: 1000,
      pointPaymentCancelFee: 100,
    },
    // ポイント支払いキャンセル（加盟店のみ）
    {
      paymentTransactionId: testPaymentTransactions[16].id,
      settlementAt: testDailyJSDate,
      merchantId: testMerchant.id,
      pointPaymentCancelAmount: 1000,
      pointPaymentCancelFee: 100,
    },
    // ポイント支払いキャンセル（加盟店と店舗）
    {
      paymentTransactionId: testPaymentTransactions[17].id,
      settlementAt: testDailyJSDate,
      merchantId: testMerchant.id,
      merchantStoreId: testMerchantStore.id,
      pointPaymentCancelAmount: 1000,
      pointPaymentCancelFee: 100,
    },

    // ポイント付与（加盟店情報なし）
    {
      paymentTransactionId: testPaymentTransactions[18].id,
      settlementAt: testDailyJSDate,
      pointRewardIssueCount: 1,
    },
    // ポイント付与（加盟店のみ）
    {
      paymentTransactionId: testPaymentTransactions[19].id,
      settlementAt: testDailyJSDate,
      merchantId: testMerchant.id,
      pointRewardIssueCount: 1,
    },
    // ポイント付与（加盟店と店舗）
    {
      paymentTransactionId: testPaymentTransactions[20].id,
      settlementAt: testDailyJSDate,
      merchantId: testMerchant.id,
      merchantStoreId: testMerchantStore.id,
      pointRewardIssueCount: 1,
    },

    // ポイント利用（加盟店情報なし）
    {
      paymentTransactionId: testPaymentTransactions[21].id,
      settlementAt: testDailyJSDate,
      pointRewardUsageAmount: 1000,
      pointRewardUsageConsumptionTax: 10,
    },
    // ポイント利用（加盟店のみ）
    {
      paymentTransactionId: testPaymentTransactions[22].id,
      settlementAt: testDailyJSDate,
      merchantId: testMerchant.id,
      pointRewardUsageAmount: 1000,
      pointRewardUsageConsumptionTax: 10,
    },
    // ポイント利用（加盟店と店舗）
    {
      paymentTransactionId: testPaymentTransactions[23].id,
      settlementAt: testDailyJSDate,
      merchantId: testMerchant.id,
      merchantStoreId: testMerchantStore.id,
      pointRewardUsageAmount: 1000,
      pointRewardUsageConsumptionTax: 10,
    },
  ]);

  describe("精算データの検証", async () => {
    it("加盟店別日別精算データが正しいこと", async () => {
      // 精算を実行
      await createPaymentSettlements({
        merchantId: testMerchant.id,
        periodicDate: testPeriodicDate,
      });

      const dailyMerchantSettlements = await db
        .select()
        .from(paymentDailyMerchantSettlements)
        .where(
          and(
            eq(paymentDailyMerchantSettlements.merchantId, testMerchant.id),
            eq(paymentDailyMerchantSettlements.settlementDate, testDailyDate),
          ),
        );

      expect(dailyMerchantSettlements).toHaveLength(1);
      expect(dailyMerchantSettlements[0]).toMatchObject({
        merchantId: testMerchant.id,
        settlementDate: testDailyDate,
        status: PaymentSettlementStatusEnum.SUCCESS,
        // 加盟店のみのデータの集計値（2件分）
        chargeCount: 2,
        chargeAmount: 2000,
        chargeFee: 200,
        chargeFeeConsumptionTax: 20,
        chargeCancelCount: 2,
        chargeCancelAmount: 2000,
        chargeCancelFee: 200,
        chargeCancelFeeConsumptionTax: 20,
        pointPaymentCount: 2,
        pointPaymentAmount: 2000,
        pointPaymentFee: 200,
        pointPaymentCancelCount: 2,
        pointPaymentCancelAmount: 2000,
        pointPaymentCancelFee: 200,
        pointRewardIssueCount: 2,
        pointRewardUsageCount: 2,
        pointRewardUsageAmount: 2000,
        pointRewardUsageConsumptionTax: 20,
        paymentCount: 2,
        paymentAmount: 2000,
        paymentFee: 200,
        paymentFeeConsumptionTax: 20,
        paymentCancelCount: 2,
        paymentCancelAmount: 2000,
        paymentCancelFee: 200,
        paymentCancelFeeConsumptionTax: 20,
      });
    });

    it("加盟店別締め精算データが正しいこと", async () => {
      // 精算を実行
      await createPaymentSettlements({
        merchantId: testMerchant.id,
        periodicDate: testPeriodicDate,
      });

      const periodicMerchantSettlements = await db
        .select()
        .from(paymentPeriodicMerchantSettlements)
        .where(
          and(
            eq(paymentPeriodicMerchantSettlements.merchantId, testMerchant.id),
            eq(
              paymentPeriodicMerchantSettlements.settlementPeriodFrom,
              testPeriodicDate.from,
            ),
          ),
        );

      expect(periodicMerchantSettlements).toHaveLength(1);
      expect(periodicMerchantSettlements[0]).toMatchObject({
        merchantId: testMerchant.id,
        settlementPeriodFrom: testPeriodicDate.from,
        settlementPeriodTo: testPeriodicDate.to,
        status: PaymentSettlementStatusEnum.SUCCESS,
        // 加盟店のみのデータの集計値（2件分）
        chargeCount: 2,
        chargeAmount: 2000,
        chargeFee: 200,
        chargeFeeConsumptionTax: 20,
        chargeCancelCount: 2,
        chargeCancelAmount: 2000,
        chargeCancelFee: 200,
        chargeCancelFeeConsumptionTax: 20,
        pointPaymentCount: 2,
        pointPaymentAmount: 2000,
        pointPaymentFee: 200,
        pointPaymentCancelCount: 2,
        pointPaymentCancelAmount: 2000,
        pointPaymentCancelFee: 200,
        pointRewardIssueCount: 2,
        pointRewardUsageCount: 2,
        pointRewardUsageAmount: 2000,
        pointRewardUsageConsumptionTax: 20,
        paymentCount: 2,
        paymentAmount: 2000,
        paymentFee: 200,
        paymentFeeConsumptionTax: 20,
        paymentCancelCount: 2,
        paymentCancelAmount: 2000,
        paymentCancelFee: 200,
        paymentCancelFeeConsumptionTax: 20,
      });
    });

    it("店舗別日別精算データが正しいこと", async () => {
      // 精算を実行
      await createPaymentSettlements({
        merchantId: testMerchant.id,
        periodicDate: testPeriodicDate,
      });

      const dailyStoreSettlements = await db
        .select()
        .from(paymentDailyMerchantStoreSettlements)
        .where(
          and(
            eq(
              paymentDailyMerchantStoreSettlements.merchantStoreId,
              testMerchantStore.id,
            ),
            eq(
              paymentDailyMerchantStoreSettlements.settlementDate,
              testDailyDate,
            ),
          ),
        );

      expect(dailyStoreSettlements).toHaveLength(1);
      expect(dailyStoreSettlements[0]).toMatchObject({
        merchantId: testMerchant.id,
        merchantStoreId: testMerchantStore.id,
        settlementDate: testDailyDate,
        status: PaymentSettlementStatusEnum.SUCCESS,
        // 加盟店と店舗のデータの集計値（1件分）
        chargeCount: 1,
        chargeAmount: 1000,
        chargeFee: 100,
        chargeFeeConsumptionTax: 10,
        chargeCancelCount: 1,
        chargeCancelAmount: 1000,
        chargeCancelFee: 100,
        chargeCancelFeeConsumptionTax: 10,
        pointPaymentCount: 1,
        pointPaymentAmount: 1000,
        pointPaymentFee: 100,
        pointPaymentCancelCount: 1,
        pointPaymentCancelAmount: 1000,
        pointPaymentCancelFee: 100,
        pointRewardIssueCount: 1,
        pointRewardUsageCount: 1,
        pointRewardUsageAmount: 1000,
        pointRewardUsageConsumptionTax: 10,
        paymentCount: 1,
        paymentAmount: 1000,
        paymentFee: 100,
        paymentFeeConsumptionTax: 10,
        paymentCancelCount: 1,
        paymentCancelAmount: 1000,
        paymentCancelFee: 100,
        paymentCancelFeeConsumptionTax: 10,
      });
    });

    it("店舗別締め精算データが正しいこと", async () => {
      // 精算を実行
      await createPaymentSettlements({
        merchantId: testMerchant.id,
        periodicDate: testPeriodicDate,
      });

      const periodicStoreSettlements = await db
        .select()
        .from(paymentPeriodicMerchantStoreSettlements)
        .where(
          and(
            eq(
              paymentPeriodicMerchantStoreSettlements.merchantStoreId,
              testMerchantStore.id,
            ),
            eq(
              paymentPeriodicMerchantStoreSettlements.settlementPeriodFrom,
              testPeriodicDate.from,
            ),
          ),
        );

      expect(periodicStoreSettlements).toHaveLength(1);
      expect(periodicStoreSettlements[0]).toMatchObject({
        merchantId: testMerchant.id,
        merchantStoreId: testMerchantStore.id,
        settlementPeriodFrom: testPeriodicDate.from,
        settlementPeriodTo: testPeriodicDate.to,
        status: PaymentSettlementStatusEnum.SUCCESS,
        // 加盟店と店舗のデータの集計値（1件分）
        chargeCount: 1,
        chargeAmount: 1000,
        chargeFee: 100,
        chargeFeeConsumptionTax: 10,
        chargeCancelCount: 1,
        chargeCancelAmount: 1000,
        chargeCancelFee: 100,
        chargeCancelFeeConsumptionTax: 10,
        pointPaymentCount: 1,
        pointPaymentAmount: 1000,
        pointPaymentFee: 100,
        pointPaymentCancelCount: 1,
        pointPaymentCancelAmount: 1000,
        pointPaymentCancelFee: 100,
        pointRewardIssueCount: 1,
        pointRewardUsageCount: 1,
        pointRewardUsageAmount: 1000,
        pointRewardUsageConsumptionTax: 10,
        paymentCount: 1,
        paymentAmount: 1000,
        paymentFee: 100,
        paymentFeeConsumptionTax: 10,
        paymentCancelCount: 1,
        paymentCancelAmount: 1000,
        paymentCancelFee: 100,
        paymentCancelFeeConsumptionTax: 10,
      });
    });
  });
});
