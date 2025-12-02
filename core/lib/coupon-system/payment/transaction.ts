import { siteConfig } from "@/app/_config/site-config";
import { db, paymentSettlements, paymentTransactions, payments } from "@/db";
import Decimal from "decimal.js";
import { eq } from "drizzle-orm";

/**
 * 決済を開始する。
 *
 * @param payment 決済
 * @returns 決済
 */
export function startPayment(
  payment: Omit<typeof payments.$inferInsert, "status">,
) {
  return db
    .insert(payments)
    .values({
      ...payment,
      status: "PROCESSING",
    })
    .returning()
    .get();
}

/**
 * 決済を終了する。
 *
 * @param paymentId 決済ID
 * @returns 決済
 */
export function endPayment(
  paymentId: string,
  paymentResult: Partial<typeof payments.$inferInsert>,
) {
  return db
    .update(payments)
    .set(paymentResult)
    .where(eq(payments.id, paymentId))
    .returning()
    .get();
}

/**
 * 決済詳細を開始する。
 *
 * @param paymentTransaction 決済詳細
 * @returns 決済詳細
 */
export function startPaymentTransaction(
  paymentTransaction: Omit<
    typeof paymentTransactions.$inferInsert,
    "status" | "operationType" | "orderNo" | "reqNo"
  >,
) {
  return db
    .insert(paymentTransactions)
    .values({
      ...paymentTransaction,
      status: "PROCESSING",
      orderNo: "",
      reqNo: "",
    })
    .returning()
    .get();
}

/**
 * 決済詳細を終了する。
 *
 * @param paymentTransactionId 決済詳細ID
 * @returns 決済詳細
 */
export function endPaymentTransaction(
  paymentTransactionId: string,
  paymentResult: Omit<
    Partial<typeof paymentTransactions.$inferInsert>,
    "id" | "createdAt" | "updatedAt" | "providerId" | "transactionId"
  >,
) {
  return db
    .update(paymentTransactions)
    .set(paymentResult)
    .where(eq(paymentTransactions.id, paymentTransactionId))
    .returning()
    .get();
}

/**
 * 複数の決済トランザクションに対して決済精算データを作成する
 *
 * @param transactions 決済トランザクションの配列
 * @returns 作成された決済精算データの配列
 */
export function createPaymentSettlements(props: {
  transactions: (typeof paymentTransactions.$inferSelect | undefined)[];
  paymentAt: Date;
}) {
  try {
    // 引数の分割
    const { transactions, paymentAt } = props;

    // 有効なトランザクションのみフィルタリングして、それぞれに対して決済精算値を生成
    const settlementValues: (typeof paymentSettlements.$inferInsert)[] = [];

    // 値が存在する場合のみ決済精算値を生成
    for (const transaction of transactions) {
      if (transaction) {
        settlementValues.push(
          createSettlementValues({
            transaction,
            paymentAt,
          }),
        );
      }
    }

    // 値が存在する場合のみ一括挿入を実行
    if (settlementValues.length === 0) {
      return [];
    }

    // 一括挿入を実行
    return db.insert(paymentSettlements).values(settlementValues);
  } catch (e) {
    throw new Error(
      `決済精算データの作成に失敗しました: ${e instanceof Error ? e.message : "不明なエラー"}`,
    );
  }
}

/**
 * createPaymentSettlementデータ生成
 */
function createSettlementValues(props: {
  transaction: typeof paymentTransactions.$inferSelect;
  paymentAt: Date;
}): typeof paymentSettlements.$inferInsert {
  const { transaction, paymentAt } = props;
  const settlement: typeof paymentSettlements.$inferInsert = {
    paymentTransactionId: transaction.id,
    merchantId: transaction.merchantId,
    merchantStoreId: transaction.merchantStoreId,
    chargeAmount: 0,
    chargeFee: 0,
    chargeFeeConsumptionTax: 0,
    chargeCancelAmount: 0,
    chargeCancelFee: 0,
    chargeCancelFeeConsumptionTax: 0,
    paymentAmount: 0,
    paymentFee: 0,
    paymentFeeConsumptionTax: 0,
    paymentCancelAmount: 0,
    paymentCancelFee: 0,
    paymentCancelFeeConsumptionTax: 0,
    pointPaymentAmount: 0,
    pointPaymentFee: 0,
    pointPaymentCancelAmount: 0,
    pointPaymentCancelFee: 0,
    settlementAt: paymentAt,
  };

  // チャージ関連の金額設定
  const rawValueCharged = transaction.valueCharged;
  if (rawValueCharged && rawValueCharged !== 0) {
    // 手数料・消費税は正の整数値として記録するため絶対値を取得
    const positiveValueCharged = Math.abs(rawValueCharged);
    const { fee, tax } = calculateFeeAndTax({
      amount: positiveValueCharged,
      feeRate: siteConfig.provider.settlement.valueChargeFeeRate,
      taxRate: siteConfig.provider.settlement.consumptionTaxRate,
    });

    if (rawValueCharged > 0) {
      settlement.chargeAmount = positiveValueCharged;
      settlement.chargeFee = fee;
      settlement.chargeFeeConsumptionTax = tax;
    } else if (rawValueCharged < 0) {
      settlement.chargeCancelAmount = positiveValueCharged;
      settlement.chargeCancelFee = fee;
      settlement.chargeCancelFeeConsumptionTax = tax;
    }
  }

  // 決済関連の金額設定
  const rawValueUsed = transaction.valueUsed;
  if (rawValueUsed && rawValueUsed !== 0) {
    // 手数料・消費税は正の整数値として記録するため絶対値を取得
    const positiveValueUsed = Math.abs(rawValueUsed);
    const { fee, tax } = calculateFeeAndTax({
      amount: positiveValueUsed,
      feeRate: siteConfig.provider.settlement.valueUsageFeeRate,
      taxRate: siteConfig.provider.settlement.consumptionTaxRate,
    });

    if (rawValueUsed > 0) {
      settlement.paymentAmount = positiveValueUsed;
      settlement.paymentFee = fee;
      settlement.paymentFeeConsumptionTax = tax;
    } else if (rawValueUsed < 0) {
      settlement.paymentCancelAmount = positiveValueUsed;
      settlement.paymentCancelFee = fee;
      settlement.paymentCancelFeeConsumptionTax = tax;
    }
  }

  // NOTE: ポイントのチャージは存在しないため実装しない
  // ...

  // ポイント決済関連の金額設定
  const rawPointUsed = transaction.pointUsed;
  if (rawPointUsed && rawPointUsed !== 0) {
    // 手数料は正の整数値として記録するため絶対値を取得
    const positivePointUsed = Math.abs(rawPointUsed);
    const fee = calculateFee({
      amount: positivePointUsed,
      feeRate: siteConfig.provider.settlement.pointUsageFeeRate,
    });

    if (rawPointUsed > 0) {
      settlement.pointPaymentAmount = positivePointUsed;
      settlement.pointPaymentFee = fee;
    } else if (rawPointUsed < 0) {
      settlement.pointPaymentCancelAmount = positivePointUsed;
      settlement.pointPaymentCancelFee = fee;
    }
  }

  return settlement;
}

/**
 * ポイント交換関連の決済精算データを生成する
 */
export function createPointRewardPaymentSettlement(
  props: {
    transactionId: string;
    merchantId: string | null;
    merchantStoreId: string | null;
    paymentAt: Date;
  } & (
    | {
        type: "ISSUE";
        count: number;
      }
    | {
        type: "USE";
        price: number;
      }
  ),
) {
  try {
    const settlement: typeof paymentSettlements.$inferInsert = {
      paymentTransactionId: props.transactionId,
      merchantId: props.merchantId,
      merchantStoreId: props.merchantStoreId,
      pointRewardIssueCount: 0,
      pointRewardUsageAmount: 0,
      pointRewardUsageConsumptionTax: 0,
      settlementAt: props.paymentAt,
    };

    switch (props.type) {
      case "ISSUE":
        settlement.pointRewardIssueCount = props.count;
        break;

      case "USE":
        settlement.pointRewardUsageAmount = props.price;
        settlement.pointRewardUsageConsumptionTax = 0; // クーポン・体験は非課税のため、消費税は0
        break;
    }

    // 一括挿入を実行
    return db.insert(paymentSettlements).values(settlement);
  } catch (e) {
    throw new Error(
      `ポイント交換商品の決済精算データの作成に失敗しました: ${e instanceof Error ? e.message : "不明なエラー"}`,
    );
  }
}

/**
 * 手数料を計算する
 *
 * @param props 金額、手数料率
 * @returns 手数料
 */
function calculateFee(props: {
  amount: number;
  feeRate: string;
}): number {
  const { amount, feeRate } = props;
  try {
    const feeRateDecimal = new Decimal(feeRate);

    if (feeRateDecimal.isNegative() || feeRateDecimal.gte(1)) {
      throw new Error(`手数料率は0以上1未満である必要があります: ${feeRate}`);
    }

    return feeRateDecimal.mul(amount).floor().toNumber();
  } catch (e) {
    if (e instanceof Error) {
      throw new Error(`手数料計算エラー: ${e.message}`);
    }
    throw new Error("手数料計算中に予期せぬエラーが発生しました");
  }
}

/**
 * 消費税を計算する
 *
 * @param props 手数料、消費税率
 * @returns 消費税
 */
function calculateTax(props: {
  fee: number;
  taxRate: string;
}): number {
  const { fee, taxRate } = props;
  try {
    const taxRateDecimal = new Decimal(taxRate);

    if (taxRateDecimal.isNegative() || taxRateDecimal.gte(1)) {
      throw new Error(`消費税率は0以上1未満である必要があります: ${taxRate}`);
    }

    return taxRateDecimal.mul(fee).floor().toNumber();
  } catch (e) {
    if (e instanceof Error) {
      throw new Error(`消費税計算エラー: ${e.message}`);
    }
    throw new Error("消費税計算中に予期せぬエラーが発生しました");
  }
}

/**
 * 手数料と消費税を計算する
 *
 * @param props 金額、手数料率、消費税率
 * @returns 手数料と消費税
 */
function calculateFeeAndTax(props: {
  amount: number;
  feeRate: string;
  taxRate: string;
}): { fee: number; tax: number } {
  const { amount, feeRate, taxRate } = props;
  const fee = calculateFee({ amount, feeRate });
  const tax = calculateTax({ fee, taxRate });
  return { fee, tax };
}
