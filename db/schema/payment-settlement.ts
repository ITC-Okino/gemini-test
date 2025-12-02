import { relations } from "drizzle-orm";
import {
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";
import { commonSchema } from "./core/schema";
import { merchantStores, merchants } from "./merchant";
import {
  PaymentSettlementStatusOptions,
  PaymentSettlementTypeOptions,
} from "./payment-settlement.enum";

/**
 * 精算データの基礎共通カラム
 */
const paymentSettlementCoreColumns = {
  /** ステータス */
  status: text({ enum: PaymentSettlementStatusOptions }).notNull(),
};

/**
 * 精算データの共通カラム
 */
const paymentSettlementAggregationColumns = {
  /** チャージ件数 */
  chargeCount: integer().notNull().default(0),
  /** チャージ金額 */
  chargeAmount: integer().notNull().default(0),
  /** チャージ手数料 */
  chargeFee: integer().notNull().default(0),
  /** チャージ手数料消費税 */
  chargeFeeConsumptionTax: integer().notNull().default(0),

  /** チャージ取消件数 */
  chargeCancelCount: integer().notNull().default(0),
  /** チャージ取消金額 */
  chargeCancelAmount: integer().notNull().default(0),
  /** チャージ取消手数料 */
  chargeCancelFee: integer().notNull().default(0),
  /** チャージ取消手数料消費税 */
  chargeCancelFeeConsumptionTax: integer().notNull().default(0),

  /** 決済件数 */
  paymentCount: integer().notNull().default(0),
  /** 決済金額 */
  paymentAmount: integer().notNull().default(0),
  /** 決済手数料 */
  paymentFee: integer().notNull().default(0),
  /** 決済手数料消費税 */
  paymentFeeConsumptionTax: integer().notNull().default(0),

  /** 決済取消件数 */
  paymentCancelCount: integer().notNull().default(0),
  /** 決済取消金額 */
  paymentCancelAmount: integer().notNull().default(0),
  /** 決済取消手数料 */
  paymentCancelFee: integer().notNull().default(0),
  /** 決済取消手数料消費税 */
  paymentCancelFeeConsumptionTax: integer().notNull().default(0),

  /** ポイント決済件数 */
  pointPaymentCount: integer().notNull().default(0),
  /** ポイント決済金額 */
  pointPaymentAmount: integer().notNull().default(0),
  /** ポイント決済手数料 */
  pointPaymentFee: integer().notNull().default(0),

  /** ポイント決済取消件数 */
  pointPaymentCancelCount: integer().notNull().default(0),
  /** ポイント決済取消金額 */
  pointPaymentCancelAmount: integer().notNull().default(0),
  /** ポイント決済取消手数料 */
  pointPaymentCancelFee: integer().notNull().default(0),

  /** ポイント交換商品（表示型）発行件数 */
  pointRewardIssueCount: integer().notNull().default(0),

  /** ポイント交換商品（表示型）利用件数 */
  pointRewardUsageCount: integer().notNull().default(0),
  /** ポイント交換商品（表示型）利用金額 */
  pointRewardUsageAmount: integer().notNull().default(0),
  /** @deprecated ポイント交換商品（表示型）利用金額 消費税。クーポン・体験は非課税のため常に0。互換性のために残されています。*/
  pointRewardUsageConsumptionTax: integer().notNull().default(0),
};

/**
 * 精算データの日別用の共通カラム。
 */
const paymentDailySettlementCoreColumns = {
  /** 精算対象日 */
  settlementDate: text().notNull(),
};

/**
 * 日別/加盟店別精算データ
 */
export const paymentDailyMerchantSettlements = sqliteTable(
  "PaymentDailyMerchantSettlement",
  {
    /** 加盟店ID */
    merchantId: text()
      .notNull()
      .references(() => merchants.id),

    /** 精算関連の基礎カラム */
    ...paymentSettlementCoreColumns,
    /** 精算関連の日別用の基礎カラム */
    ...paymentDailySettlementCoreColumns,

    /** 精算関連の共通カラム */
    ...paymentSettlementAggregationColumns,

    /** 共通カラム */
    ...commonSchema,
  },
  (table) => [
    /** 加盟店IDと精算対象日の複合ユニークインデックス */
    uniqueIndex("paymentDailyMerchantSettlementUnique").on(
      table.merchantId,
      table.settlementDate,
    ),
  ],
);

/**
 * 日別/加盟店別精算データのリレーション
 */
export const paymentDailyMerchantSettlementRelations = relations(
  paymentDailyMerchantSettlements,
  ({ one }) => ({
    /** 加盟店 */
    merchant: one(merchants, {
      fields: [paymentDailyMerchantSettlements.merchantId],
      references: [merchants.id],
    }),
  }),
);

/**
 * 日別/店舗別精算データ
 */
export const paymentDailyMerchantStoreSettlements = sqliteTable(
  "PaymentDailyMerchantStoreSettlement",
  {
    /** 加盟店ID */
    merchantId: text()
      .notNull()
      .references(() => merchants.id),
    /** 加盟店店舗ID */
    merchantStoreId: text()
      .notNull()
      .references(() => merchantStores.id),

    /** 精算関連の基礎カラム */
    ...paymentSettlementCoreColumns,
    /** 精算関連の日別用の基礎カラム */
    ...paymentDailySettlementCoreColumns,

    /** 精算関連の共通カラム */
    ...paymentSettlementAggregationColumns,

    /** 共通カラム */
    ...commonSchema,
  },
  (table) => [
    /** 店舗IDと精算対象日の複合ユニークインデックス */
    uniqueIndex("paymentDailyMerchantStoreSettlementUnique").on(
      table.merchantId,
      table.merchantStoreId,
      table.settlementDate,
    ),
  ],
);

/**
 * 日別/店舗別精算データのリレーション
 */
export const paymentDailyMerchantStoreSettlementRelations = relations(
  paymentDailyMerchantStoreSettlements,
  ({ one }) => ({
    /** 加盟店 */
    merchant: one(merchants, {
      fields: [paymentDailyMerchantStoreSettlements.merchantId],
      references: [merchants.id],
    }),

    /** 加盟店店舗 */
    merchantStore: one(merchantStores, {
      fields: [paymentDailyMerchantStoreSettlements.merchantStoreId],
      references: [merchantStores.id],
    }),
  }),
);

/**
 * 締め精算データの基礎カラム
 */
const paymentPeriodicSettlementCoreColumns = {
  /** 精算対象開始日 */
  settlementPeriodFrom: text().notNull(),
  /** 精算対象終了日 */
  settlementPeriodTo: text().notNull(),
};

/**
 * 締め精算データの共通カラム
 */
const paymentPeriodicSettlementAggregationColumns = {
  /** 精算種別 */
  settlementType: text({ enum: PaymentSettlementTypeOptions }).notNull(),
  /** 精算金額 */
  settlementAmount: integer().notNull().default(0),
  /** 支払金額 */
  settlementPaymentAmount: integer().notNull().default(0),
  /** 請求金額 */
  settlementBillingAmount: integer().notNull().default(0),
};

/**
 * 加盟店別 締め精算データのテーブル
 */
export const paymentPeriodicMerchantSettlements = sqliteTable(
  "PaymentPeriodicMerchantSettlements",
  {
    /** 加盟店ID */
    merchantId: text()
      .notNull()
      .references(() => merchants.id),

    /** 発行番号 */
    issueNumber: text().notNull().unique(),

    /** 精算関連の基礎カラム */
    ...paymentSettlementCoreColumns,
    /** 締め精算関連の基礎カラム */
    ...paymentPeriodicSettlementCoreColumns,

    /** 精算関連の共通カラム */
    ...paymentSettlementAggregationColumns,
    /** 締め精算関連の共通カラム */
    ...paymentPeriodicSettlementAggregationColumns,

    /** 支払金額前期間繰越し */
    prevPeriodCarryoverAmount: integer().notNull().default(0),
    /** 支払金額翌期間繰越し */
    nextPeriodCarryoverAmount: integer().notNull().default(0),

    /** 手動精算フラグ (false: 自動精算, true: 手動精算) */
    isManual: integer({ mode: "boolean" }).notNull().default(false),

    /** 共通カラム */
    ...commonSchema,
  },
  (table) => [
    /** 加盟店IDと精算対象開始日と精算対象終了日の複合ユニークインデックス */
    uniqueIndex("paymentPeriodicMerchantSettlementUnique").on(
      table.merchantId,
      table.settlementPeriodFrom,
    ),
  ],
);

/**
 * 加盟店別 締め精算データのリレーション
 */
export const paymentPeriodicMerchantSettlementRelations = relations(
  paymentPeriodicMerchantSettlements,
  ({ one }) => ({
    /** 加盟店 */
    merchant: one(merchants, {
      fields: [paymentPeriodicMerchantSettlements.merchantId],
      references: [merchants.id],
    }),
  }),
);

/**
 * 加盟店店舗別 締め精算データのテーブル
 */
export const paymentPeriodicMerchantStoreSettlements = sqliteTable(
  "PaymentPeriodicMerchantStoreSettlements",
  {
    /** 加盟店ID */
    merchantId: text()
      .notNull()
      .references(() => merchants.id),
    /** 加盟店店舗ID */
    merchantStoreId: text()
      .notNull()
      .references(() => merchantStores.id),

    /** 精算関連の基礎カラム */
    ...paymentSettlementCoreColumns,
    /** 締め精算関連の基礎カラム */
    ...paymentPeriodicSettlementCoreColumns,

    /** 精算関連の共通カラム */
    ...paymentSettlementAggregationColumns,
    /** 締め精算関連の共通カラム */
    ...paymentPeriodicSettlementAggregationColumns,

    /** 共通カラム */
    ...commonSchema,
  },
  (table) => [
    /** 加盟店IDと加盟店店舗IDと精算対象開始日と精算対象終了日の複合ユニークインデックス */
    uniqueIndex("paymentPeriodicMerchantStoreSettlementUnique").on(
      table.merchantId,
      table.merchantStoreId,
      table.settlementPeriodFrom,
    ),
  ],
);

/**
 * 加盟店店舗別 締め精算データのリレーション
 */
export const paymentPeriodicMerchantStoreSettlementRelations = relations(
  paymentPeriodicMerchantStoreSettlements,
  ({ one }) => ({
    /** 加盟店 */
    merchant: one(merchants, {
      fields: [paymentPeriodicMerchantStoreSettlements.merchantId],
      references: [merchants.id],
    }),
    /** 加盟店店舗 */
    merchantStore: one(merchantStores, {
      fields: [paymentPeriodicMerchantStoreSettlements.merchantStoreId],
      references: [merchantStores.id],
    }),
  }),
);
