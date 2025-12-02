import { createPaymentSettlements } from "@/app/_service/settlement/create-payment-settlements";
import { DateTime } from "@/core/lib/date";
import { logger } from "@/core/lib/logger";
import {
  bankAccounts,
  db,
  merchantStores,
  merchants,
  paymentSettlements,
  paymentTransactions,
  payments,
} from "@/db";

/**
 * 精算関連のseedデータを生成する
 */
export async function seedSettlementRelatedData() {
  const originalLoggerInfo = logger.info;
  function enableLogger() {
    logger.info = originalLoggerInfo;
  }
  function disableLogger() {
    logger.info = () => {};
  }

  // 繰越金額
  const periodicCarryoverThreshold = 1000;

  // テストデータのセットアップ
  const seedStartDate = DateTime.fromObject({
    year: DateTime.now().year,
    month: 1,
    day: 1,
  });

  /** 精算用の銀行口座を作成する */
  const seedBankAccount = await db
    .insert(bankAccounts)
    .values({
      bankCode: "0001",
      branchCode: "100",
      accountType: "ORDINARY",
      accountNumber: "1234567",
      accountName: "ｾｲｻﾝｷﾞﾝｺｳｺｳｻﾞ",
    })
    .returning({ id: bankAccounts.id })
    .get();

  /** 精算用の加盟店を作成する */
  const seedMerchant = await db
    .insert(merchants)
    .values({
      name: "精算用加盟店",
      customId: "settlement-merchant",
      representative: "精算用代表者",
      representativeKana: "せいさんようだいひょうしゃ",
      tel: "09012345678",
      zip: "1234567",
      prefecture: "13",
      city: "千代田区",
      address1: "千代田1-1-1",
      bankAccountId: seedBankAccount.id,
      status: "ACTIVE",
      createdAt: seedStartDate.toJSDate(),
      updatedAt: seedStartDate.toJSDate(),
    })
    .returning({ id: merchants.id })
    .get();

  /** 精算用の加盟店店舗を作成する */
  const seedMerchantStore = await db
    .insert(merchantStores)
    .values({
      merchantId: seedMerchant.id,
      status: "ACTIVE",
      name: "精算用加盟店店舗",
      email: "settlement-store@example.com",
      description: "精算用加盟店店舗の説明",
      tel: "09012345678",
      zip: "1234567",
      prefecture: "13",
      city: "千代田区",
      address1: "千代田1-1-1",
      genre: "RETAIL",
      googleMapUrl: "https://example.com/map",
      terminalId: "TERMINAL_001",
      createdAt: seedStartDate.toJSDate(),
      updatedAt: seedStartDate.toJSDate(),
    })
    .returning({ id: merchantStores.id })
    .get();

  /** 精算用の仮決済を作成する */
  async function createPaymentTransactions(props: {
    count: number;
    settlementAt: Date;
  }) {
    /** 精算用の仮決済を作成する */
    const testPayments = await db
      .insert(payments)
      .values(
        Array.from(
          { length: props.count },
          () =>
            ({
              type: "ACTIVATE" as const,
              status: "SUCCESS" as const,
              merchantId: seedMerchant.id,
              merchantStoreId: seedMerchantStore.id,
              price: 0,
              tranAt: props.settlementAt,
            }) satisfies typeof payments.$inferInsert,
        ),
      )
      .returning({ id: payments.id });

    /** 精算用の仮決済トランザクションを作成する */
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

    return testPaymentTransactions;
  }

  // ##############################
  // ## シンプルな精算用のテストデータ ##
  // ##############################

  // テスト日付
  const seedDate = seedStartDate;
  const seedPeriodicDate = {
    from: seedDate.startOf("month").toFormat("yyyyMMdd"),
    to: seedDate.endOf("month").toFormat("yyyyMMdd"),
  };

  /** 精算用の仮決済を作成する */
  const testPaymentTransactions = await createPaymentTransactions({
    count: 24,
    settlementAt: seedStartDate.toJSDate(),
  });

  // 基本的なテストデータを作成
  await db.insert(paymentSettlements).values([
    // 通常決済（加盟店情報なし）
    {
      paymentTransactionId: testPaymentTransactions[0].id,
      settlementAt: seedStartDate.toJSDate(),
      chargeAmount: 1000,
      chargeFee: 100,
      chargeFeeConsumptionTax: 10,
    },
    // 通常決済（加盟店のみ）
    {
      paymentTransactionId: testPaymentTransactions[1].id,
      settlementAt: seedStartDate.toJSDate(),
      merchantId: seedMerchant.id,
      chargeAmount: 1000,
      chargeFee: 100,
      chargeFeeConsumptionTax: 10,
    },
    // 通常決済（加盟店と店舗）
    {
      paymentTransactionId: testPaymentTransactions[2].id,
      settlementAt: seedStartDate.toJSDate(),
      merchantId: seedMerchant.id,
      merchantStoreId: seedMerchantStore.id,
      chargeAmount: 1000,
      chargeFee: 100,
      chargeFeeConsumptionTax: 10,
    },

    // 支払い（加盟店情報なし）
    {
      paymentTransactionId: testPaymentTransactions[3].id,
      settlementAt: seedStartDate.plus({ days: 1 }).toJSDate(),
      paymentAmount: 1000,
      paymentFee: 100,
      paymentFeeConsumptionTax: 10,
    },
    // 支払い（加盟店のみ）
    {
      paymentTransactionId: testPaymentTransactions[4].id,
      settlementAt: seedStartDate.plus({ days: 1 }).toJSDate(),
      merchantId: seedMerchant.id,
      paymentAmount: 1000,
      paymentFee: 100,
      paymentFeeConsumptionTax: 10,
    },
    // 支払い（加盟店と店舗）
    {
      paymentTransactionId: testPaymentTransactions[5].id,
      settlementAt: seedStartDate.plus({ days: 1 }).toJSDate(),
      merchantId: seedMerchant.id,
      merchantStoreId: seedMerchantStore.id,
      paymentAmount: 1000,
      paymentFee: 100,
      paymentFeeConsumptionTax: 10,
    },

    // 決済キャンセル（加盟店情報なし）
    {
      paymentTransactionId: testPaymentTransactions[6].id,
      settlementAt: seedStartDate.plus({ days: 2 }).toJSDate(),
      paymentCancelAmount: 1000,
      paymentCancelFee: 100,
      paymentCancelFeeConsumptionTax: 10,
    },
    // 決済キャンセル（加盟店のみ）
    {
      paymentTransactionId: testPaymentTransactions[7].id,
      settlementAt: seedStartDate.plus({ days: 2 }).toJSDate(),
      merchantId: seedMerchant.id,
      paymentCancelAmount: 1000,
      paymentCancelFee: 100,
      paymentCancelFeeConsumptionTax: 10,
    },
    // 決済キャンセル（加盟店と店舗）
    {
      paymentTransactionId: testPaymentTransactions[8].id,
      settlementAt: seedStartDate.plus({ days: 2 }).toJSDate(),
      merchantId: seedMerchant.id,
      merchantStoreId: seedMerchantStore.id,
      paymentCancelAmount: 1000,
      paymentCancelFee: 100,
      paymentCancelFeeConsumptionTax: 10,
    },

    // チャージキャンセル（加盟店情報なし）
    {
      paymentTransactionId: testPaymentTransactions[9].id,
      settlementAt: seedStartDate.plus({ days: 3 }).toJSDate(),
      chargeCancelAmount: 1000,
      chargeCancelFee: 100,
      chargeCancelFeeConsumptionTax: 10,
    },
    // チャージキャンセル（加盟店のみ）
    {
      paymentTransactionId: testPaymentTransactions[10].id,
      settlementAt: seedStartDate.plus({ days: 3 }).toJSDate(),
      merchantId: seedMerchant.id,
      chargeCancelAmount: 1000,
      chargeCancelFee: 100,
      chargeCancelFeeConsumptionTax: 10,
    },
    // チャージキャンセル（加盟店と店舗）
    {
      paymentTransactionId: testPaymentTransactions[11].id,
      settlementAt: seedStartDate.plus({ days: 3 }).toJSDate(),
      merchantId: seedMerchant.id,
      merchantStoreId: seedMerchantStore.id,
      chargeCancelAmount: 1000,
      chargeCancelFee: 100,
      chargeCancelFeeConsumptionTax: 10,
    },

    // ポイント支払い（加盟店情報なし）
    {
      paymentTransactionId: testPaymentTransactions[12].id,
      settlementAt: seedStartDate.plus({ days: 4 }).toJSDate(),
      pointPaymentAmount: 1000,
      pointPaymentFee: 100,
    },
    // ポイント支払い（加盟店のみ）
    {
      paymentTransactionId: testPaymentTransactions[13].id,
      settlementAt: seedStartDate.plus({ days: 4 }).toJSDate(),
      merchantId: seedMerchant.id,
      pointPaymentAmount: 1000,
      pointPaymentFee: 100,
    },
    // ポイント支払い（加盟店と店舗）
    {
      paymentTransactionId: testPaymentTransactions[14].id,
      settlementAt: seedStartDate.plus({ days: 4 }).toJSDate(),
      merchantId: seedMerchant.id,
      merchantStoreId: seedMerchantStore.id,
      pointPaymentAmount: 1000,
      pointPaymentFee: 100,
    },

    // ポイント支払いキャンセル（加盟店情報なし）
    {
      paymentTransactionId: testPaymentTransactions[15].id,
      settlementAt: seedStartDate.plus({ days: 5 }).toJSDate(),
      pointPaymentCancelAmount: 1000,
      pointPaymentCancelFee: 100,
    },
    // ポイント支払いキャンセル（加盟店のみ）
    {
      paymentTransactionId: testPaymentTransactions[16].id,
      settlementAt: seedStartDate.plus({ days: 5 }).toJSDate(),
      merchantId: seedMerchant.id,
      pointPaymentCancelAmount: 1000,
      pointPaymentCancelFee: 100,
    },
    // ポイント支払いキャンセル（加盟店と店舗）
    {
      paymentTransactionId: testPaymentTransactions[17].id,
      settlementAt: seedStartDate.plus({ days: 5 }).toJSDate(),
      merchantId: seedMerchant.id,
      merchantStoreId: seedMerchantStore.id,
      pointPaymentCancelAmount: 1000,
      pointPaymentCancelFee: 100,
    },

    // ポイント付与（加盟店情報なし）
    {
      paymentTransactionId: testPaymentTransactions[18].id,
      settlementAt: seedStartDate.plus({ days: 6 }).toJSDate(),
      pointRewardIssueCount: 1,
    },
    // ポイント付与（加盟店のみ）
    {
      paymentTransactionId: testPaymentTransactions[19].id,
      settlementAt: seedStartDate.plus({ days: 6 }).toJSDate(),
      merchantId: seedMerchant.id,
      pointRewardIssueCount: 1,
    },
    // ポイント付与（加盟店と店舗）
    {
      paymentTransactionId: testPaymentTransactions[20].id,
      settlementAt: seedStartDate.plus({ days: 6 }).toJSDate(),
      merchantId: seedMerchant.id,
      merchantStoreId: seedMerchantStore.id,
      pointRewardIssueCount: 1,
    },

    // ポイント利用（加盟店情報なし）
    {
      paymentTransactionId: testPaymentTransactions[21].id,
      settlementAt: seedStartDate.plus({ days: 7 }).toJSDate(),
      pointRewardUsageAmount: 1000,
      pointRewardUsageConsumptionTax: 10,
    },
    // ポイント利用（加盟店のみ）
    {
      paymentTransactionId: testPaymentTransactions[22].id,
      settlementAt: seedStartDate.plus({ days: 7 }).toJSDate(),
      merchantId: seedMerchant.id,
      pointRewardUsageAmount: 1000,
      pointRewardUsageConsumptionTax: 10,
    },
    // ポイント利用（加盟店と店舗）
    {
      paymentTransactionId: testPaymentTransactions[23].id,
      settlementAt: seedStartDate.plus({ days: 7 }).toJSDate(),
      merchantId: seedMerchant.id,
      merchantStoreId: seedMerchantStore.id,
      pointRewardUsageAmount: 1000,
      pointRewardUsageConsumptionTax: 10,
    },
  ]);

  // 精算データを作成
  disableLogger();
  await createPaymentSettlements({
    merchantId: seedMerchant.id,
    periodicDate: seedPeriodicDate,
    periodicCarryoverThreshold,
  });
  enableLogger();

  // ######################################
  // ## 加盟店繰越を考慮した精算用のテストデータ ##
  // ######################################

  const patterns: Record<string, number>[] = [
    { paymentAmount: 160, paymentFee: 16 },
    { pointPaymentAmount: 160, pointPaymentFee: 16 },
    { pointRewardUsageAmount: 160 },
  ];

  // 3ヶ月分の精算データを作成
  for (let i = 1; i <= patterns.length; i++) {
    const pattern = patterns[i - 1];
    const currentSeedDate = seedDate.plus({ months: i }).startOf("month");
    const currentPeriodicDate = {
      from: currentSeedDate.startOf("month").toFormat("yyyyMMdd"),
      to: currentSeedDate.endOf("month").toFormat("yyyyMMdd"),
    };

    // 精算用の仮決済を作成
    const testPaymentTransactions = await createPaymentTransactions({
      count: 2,
      settlementAt: currentSeedDate.toJSDate(),
    });

    // 基本的なテストデータを作成
    await db.insert(paymentSettlements).values([
      // 加盟店のみ
      {
        paymentTransactionId: testPaymentTransactions[0].id,
        settlementAt: currentSeedDate.toJSDate(),
        merchantId: seedMerchant.id,
        ...Object.fromEntries(
          Object.entries(pattern).map(([key, value]) => [key, value * 2]),
        ),
      },
      // 加盟店と店舗
      {
        paymentTransactionId: testPaymentTransactions[1].id,
        settlementAt: currentSeedDate.plus({ days: 1 }).toJSDate(),
        merchantId: seedMerchant.id,
        merchantStoreId: seedMerchantStore.id,
        ...Object.fromEntries(
          Object.entries(pattern).map(([key, value]) => [key, value]),
        ),
      },
    ]);

    // 精算データを作成
    disableLogger();
    await createPaymentSettlements({
      merchantId: seedMerchant.id,
      periodicDate: currentPeriodicDate,
      periodicCarryoverThreshold,
    });
    enableLogger();
  }
}
