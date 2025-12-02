import { relations } from "drizzle-orm";
import {
  type AnySQLiteColumn,
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";
import { commonSchema } from "./core/schema";
import { merchantCouponUsages } from "./coupon";
import { merchantStores, merchants } from "./merchant";
import {
  PaymentMethodTypeOptions,
  PaymentStatusOptions,
  PaymentTransactionOperationTypeOptions,
  PaymentTransactionTypeOptions,
  PaymentTransactionVolumeTypeOptions,
  PaymentTypeOptions,
} from "./payment.enum";
import {
  pointEventLocations,
  pointEvents,
  pointRewardDonation,
  pointRewardOPGift,
  pointRewardShipments,
  pointRewardUsage,
  pointRewards,
} from "./point";
import { providerMembers } from "./provider";
import { userAccounts } from "./user";

/**
 * 決済実績
 */
export const payments = sqliteTable(
  "Payment",
  {
    /** 取引の種類 */
    type: text({ enum: PaymentTypeOptions }).notNull(),
    /** 決済方法の種別 */
    methodType: text({ enum: PaymentMethodTypeOptions }),
    /** ステータス（Transaction の結果により変わる） */
    status: text({ enum: PaymentStatusOptions }).notNull(),
    /** 決済予定金額、キャンセル予定金額、獲得ポイント数、ポイント交換数など、この取引で動く金額またはポイント数（各処理で失敗した場合など、値がズレる可能性あり。成功時は各明細の合計値と一致する。） */
    price: integer().notNull(),
    /** 取引後の金額残高 */
    valueBalance: integer(),
    /** 取引後のポイント残高 */
    pointBalance: integer(),
    /** 自治体端末ID */
    providerTerminalId: text(),
    /** 店舗端末ID */
    merchantStoreTerminalId: text(),
    /** 利用者アカウントID */
    userAccountId: text().references(() => userAccounts.id),
    /** 操作した自治体メンバーのID */
    providerMemberId: text().references(() => providerMembers.id),
    /** キャンセルや返品時に対象にしたPaymentのid */
    referencePaymentId: text()
      .unique()
      .references((): AnySQLiteColumn => payments.id),
    /** 支払い注文ID（MPM・CPMで決済が発生した場合にのみ紐づかれる） */
    paymentOrderId: text()
      .unique()
      .references(() => paymentOrders.id),
    /** トークンID（MPMで決済が発生した場合にのみ紐づかれる） */
    paymentOrderTokenId: text()
      .unique()
      .references(() => paymentOrderTokens.id),
    /** 取引日時 */
    tranAt: integer({ mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
    /** タイムアウト発生日時 */
    timeoutAt: integer({ mode: "timestamp_ms" }),
    /** 加盟店ID（集計用） */
    merchantId: text().references(() => merchants.id),
    /** 店舗ID（集計用）*/
    merchantStoreId: text().references(() => merchantStores.id),
    /** ポイントイベント */
    pointEventId: text().references(() => pointEvents.id),
    /** 関連するポイントイベント位置情報 */
    pointEventLocationId: text()
      .unique()
      .references(() => pointEventLocations.id),
    /** ポイント交換 */
    pointRewardId: text().references(() => pointRewards.id),
    /** 関連するポイント交換出荷実績 */
    pointRewardShipmentId: text().references(() => pointRewardShipments.id),
    /** ポイント交換利用済み実績 */
    pointRewardUsageId: text().references(() => pointRewardUsage.id),
    /** ポイント交換寄付実績 */
    pointRewardDonationId: text().references(() => pointRewardDonation.id),
    /** OPギフト交換実績 */
    pointRewardOPGiftId: text().references(() => pointRewardOPGift.id),
    /** 共通スキーマ */
    ...commonSchema,
  },
  (payment) => [
    /** ユーザーアカウントIDから検索するためのインデックス */
    index("paymentUserAccountIdIdx").on(payment.userAccountId),
    /** 支払い注文IDから検索するためのインデックス */
    index("paymentOrderIdIdx").on(payment.paymentOrderId),
    /** 支払い注文トークンIDから検索するためのインデックス */
    index("paymentOrderTokenIdIdx").on(payment.paymentOrderTokenId),
    /** 取引日時から検索するためのインデックス */
    index("paymentTranAtIdx").on(payment.tranAt),
    /** 加盟店IDから検索するためのインデックス（集計用） */
    index("paymentMerchantIdIdx").on(payment.merchantId),
    /** 加盟店店舗IDから検索するためのインデックス（集計用） */
    index("paymentMerchantStoreIdIdx").on(payment.merchantStoreId),
    /** ポイントイベントIDから検索するためのインデックス */
    index("paymentPointEventIdIdx").on(payment.pointEventId),
    /** ポイントイベント位置情報IDから検索するためのインデックス */
    index("paymentPointEventLocationIdIdx").on(payment.pointEventLocationId),
    /** ポイント交換IDから検索するためのインデックス */
    index("paymentPointRewardIdIdx").on(payment.pointRewardId),
    /** ポイント交換出荷実績IDから検索するためのインデックス */
    index("paymentPointRewardShipmentIdIdx").on(payment.pointRewardShipmentId),
    /** ポイント交換利用済み実績IDから検索するためのインデックス */
    index("paymentPointRewardUsageIdIdx").on(payment.pointRewardUsageId),
    /** ポイント交換寄付実績IDから検索するためのインデックス */
    index("paymentPointRewardDonationIdIdx").on(payment.pointRewardDonationId),
  ],
);

/**
 * 決済実績とのリレーション
 */
export const paymentRelations = relations(payments, ({ one, many }) => ({
  /** 加盟店ID */
  merchant: one(merchants, {
    fields: [payments.merchantId],
    references: [merchants.id],
  }),
  /** 加盟店店舗 */
  merchantStore: one(merchantStores, {
    fields: [payments.merchantStoreId],
    references: [merchantStores.id],
  }),
  /** 利用者アカウントID */
  userAccount: one(userAccounts, {
    fields: [payments.userAccountId],
    references: [userAccounts.id],
  }),
  /** 操作した自治体メンバー */
  providerMember: one(providerMembers, {
    fields: [payments.providerMemberId],
    references: [providerMembers.id],
  }),
  /** 決済詳細 */
  paymentTransactions: many(paymentTransactions),
  /** キャンセル時に対象となるPayment */
  referencePayment: one(payments, {
    fields: [payments.referencePaymentId],
    references: [payments.id],
  }),
  /** 支払い注文 */
  paymentOrder: one(paymentOrders, {
    fields: [payments.paymentOrderId],
    references: [paymentOrders.id],
  }),
  /** 支払い注文トークン */
  paymentOrderToken: one(paymentOrderTokens, {
    fields: [payments.paymentOrderTokenId],
    references: [paymentOrderTokens.id],
  }),
  /** ポイントイベント */
  pointEvent: one(pointEvents, {
    fields: [payments.pointEventId],
    references: [pointEvents.id],
  }),
  /** ポイントイベント位置情報 */
  pointEventLocation: one(pointEventLocations, {
    fields: [payments.pointEventLocationId],
    references: [pointEventLocations.id],
  }),
  /** ポイント交換 */
  pointReward: one(pointRewards, {
    fields: [payments.pointRewardId],
    references: [pointRewards.id],
  }),
  /** ポイント交換出荷実績 */
  pointRewardShipment: one(pointRewardShipments, {
    fields: [payments.pointRewardShipmentId],
    references: [pointRewardShipments.id],
  }),
  /** ポイント交換利用済み実績 */
  pointRewardUsage: one(pointRewardUsage, {
    fields: [payments.pointRewardUsageId],
    references: [pointRewardUsage.id],
  }),
  /** ポイント交換寄付実績 */
  pointRewardDonation: one(pointRewardDonation, {
    fields: [payments.pointRewardDonationId],
    references: [pointRewardDonation.id],
  }),
  /** OPギフト交換実績 */
  pointRewardOPGift: one(pointRewardOPGift, {
    fields: [payments.pointRewardOPGiftId],
    references: [pointRewardOPGift.id],
  }),
  /** エラーハンドリング */
  errorHandling: one(paymentErrorHandlings, {
    fields: [payments.id],
    references: [paymentErrorHandlings.paymentId],
  }),
}));

/**
 * 決済詳細
 */
export const paymentTransactions = sqliteTable(
  "PaymentTransaction",
  {
    /** 決済実績ID */
    paymentId: text()
      .notNull()
      .references(() => payments.id),
    /** 決済内容の種類 */
    type: text({ enum: PaymentTransactionTypeOptions }).notNull(),
    /** ステータス */
    status: text({ enum: PaymentStatusOptions }).notNull(),
    /** 取引の種類 */
    operationType: text({ enum: PaymentTransactionOperationTypeOptions }),
    /** 注文番号 */
    orderNo: text().notNull(),
    /** 要求番号 */
    reqNo: text().notNull(),
    /** 対象のカード番号 */
    cardNo: text(),
    /** 対象のカードトークン */
    cardToken: text(),
    /** 入力値 */
    volume: integer(),
    /** 入力したボリュームの種類 */
    volumeType: text({ enum: PaymentTransactionVolumeTypeOptions }),
    /** 利用した金額。取り消し時はマイナス */
    valueUsed: integer(),
    /** チャージした金額。取り消し時はマイナス */
    valueCharged: integer(),
    /** 取引後の金額残高 */
    valueBalance: integer(),
    /** インセンティブとして付与された金額。取り消し時はマイナス */
    valueIncentive: integer(),
    /** 利用したポイント。取り消し時はマイナス */
    pointUsed: integer(),
    /** チャージしたポイント。取り消し時はマイナス */
    pointCharged: integer(),
    /** 利用後のポイント残高 */
    pointBalance: integer(),
    /** 利用で追加されたポイント。取り消し時はマイナス */
    pointIncentive: integer(),
    /** 外部システムで採番された取引番号。valuecardの場合:dealNo */
    tranNo: text(),
    /** 外部システムで採番された取引番号。valuecardの場合:seqNo */
    tranNo2: text(),
    /** 外部システムから返却されたエラーコード */
    originalErrorCode: text(),
    /** 外部システムから返却されたエラーメッセージ */
    originalErrorMessage: text(),
    /** タイムアウト発生日時 */
    timeoutAt: integer({ mode: "timestamp_ms" }),
    /** 加盟店クーポン利用履歴ID（決済の一部としてみなすため paymentTransactions で管理） */
    merchantCouponUsageId: text().references(() => merchantCouponUsages.id),
    /** キャンセル時などに対象にしたPaymentのtransactionId */
    referencePaymentTransactionId: text()
      .unique()
      .references((): AnySQLiteColumn => paymentTransactions.id),
    /** 取引日時 */
    tranAt: integer({ mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
    /** 参照用の自治体端末ID（集計用） */
    providerTerminalId: text(),
    /** 参照用の加盟店ID（集計用） */
    merchantId: text().references(() => merchants.id),
    /** 参照用の店舗ID（集計用） */
    merchantStoreId: text().references(() => merchantStores.id),
    /** 参照用の店舗端末ID（集計用） */
    merchantStoreTerminalId: text(),
    /** 参照用の利用者アカウントID（集計用） */
    userAccountId: text().references(() => userAccounts.id),
    /** 操作した自治体メンバーのID */
    providerMemberId: text().references(() => providerMembers.id),
    /** 共通スキーマ */
    ...commonSchema,
  },
  (paymentTransaction) => [
    /** 決済IDと種別の一意制約インデックス */
    uniqueIndex("paymentTransactionPaymentIdTypeIdx").on(
      paymentTransaction.paymentId,
      paymentTransaction.type,
    ),
    /** ステータスから検索するためのインデックス */
    index("paymentTransactionStatusIdx").on(paymentTransaction.status),
    /** 加盟店クーポン利用履歴IDから検索するためのインデックス */
    index("paymentTransactionMerchantCouponUsageIdIdx").on(
      paymentTransaction.merchantCouponUsageId,
    ),
    /** 参照用の自治体端末ID（集計用） */
    index("paymentTransactionProviderTerminalIdIdx").on(
      paymentTransaction.providerTerminalId,
    ),
    /** 参照用の加盟店ID（集計用） */
    index("paymentTransactionMerchantIdIdx").on(paymentTransaction.merchantId),
    /** 参照用の店舗ID（集計用） */
    index("paymentTransactionMerchantStoreIdIdx").on(
      paymentTransaction.merchantStoreId,
    ),
    /** 参照用の店舗の端末ID（集計用） */
    index("paymentTransactionMerchantStoreTerminalIdIdx").on(
      paymentTransaction.merchantStoreTerminalId,
    ),
    /** 参照用の利用者アカウントID（集計用） */
    index("paymentTransactionUserAccountIdIdx").on(
      paymentTransaction.userAccountId,
    ),
    /** 注文番号から検索するためのインデックス */
    index("paymentTransactionOrderNoIdx").on(paymentTransaction.orderNo),
    /** カードNoから検索するためのインデックス */
    index("paymentTransactionCardNoIdx").on(paymentTransaction.cardNo),
    /** tranNoから検索するためのインデックス */
    index("paymentTransactionTranNoIdx").on(paymentTransaction.tranNo),
    /** tranNo2から検索するためのインデックス */
    index("paymentTransactionTranNo2Idx").on(paymentTransaction.tranNo2),
    /** 取引日時から検索するためのインデックス */
    index("paymentTransactionTranAtIdx").on(paymentTransaction.tranAt),
  ],
);

/**
 * 決済のエラーハンドリング
 */
export const paymentErrorHandlings = sqliteTable(
  "PaymentErrorHandling",
  {
    /** 決済ID */
    paymentId: text()
      .notNull()
      .references(() => payments.id),
    /** 手動確認フラグ */
    manualConfirmed: integer("manualConfirmed", { mode: "boolean" }),
    /** 手動確認日時 */
    manualConfirmedAt: integer({ mode: "timestamp_ms" }),
    /** 手動確認メモ */
    manualConfirmedMemo: text(),
    /** 共通スキーマ */
    ...commonSchema,
  },
  (errorHandling) => [
    /** 決済IDのユニークインデックス */
    uniqueIndex("paymentErrorHandlingPaymentIdIdx").on(errorHandling.paymentId),
  ],
);

/**
 * 決済詳細とのリレーション
 */
export const paymentTransactionRelations = relations(
  paymentTransactions,
  ({ one }) => ({
    /** 決済実績 */
    payment: one(payments, {
      fields: [paymentTransactions.paymentId],
      references: [payments.id],
    }),
    /** 加盟店クーポン利用履歴 */
    merchantCouponUsage: one(merchantCouponUsages, {
      fields: [paymentTransactions.merchantCouponUsageId],
      references: [merchantCouponUsages.id],
    }),
    /** キャンセル時に対象となるPaymentの決済詳細 */
    referencePaymentTransaction: one(paymentTransactions, {
      fields: [paymentTransactions.referencePaymentTransactionId],
      references: [paymentTransactions.id],
    }),
    /** 取引を行った加盟店（集計用） */
    merchant: one(merchants, {
      fields: [paymentTransactions.merchantId],
      references: [merchants.id],
    }),
    /** 取引を行った端末IDに紐づく店舗（集計用） */
    merchantStore: one(merchantStores, {
      fields: [paymentTransactions.merchantStoreId],
      references: [merchantStores.id],
    }),
    /** 取引を行った利用者アカウント（集計用） */
    userAccount: one(userAccounts, {
      fields: [paymentTransactions.userAccountId],
      references: [userAccounts.id],
    }),
    /** 決済精算 */
    settlement: one(paymentSettlements, {
      fields: [paymentTransactions.id],
      references: [paymentSettlements.paymentTransactionId],
    }),
  }),
);

/**
 * 決済エラーハンドリングとのリレーション
 */
export const paymentErrorHandlingRelations = relations(
  paymentErrorHandlings,
  ({ one }) => ({
    /** 決済 */
    payment: one(payments, {
      fields: [paymentErrorHandlings.paymentId],
      references: [payments.id],
    }),
  }),
);

/**
 * CPM・MPMで作成される、利用者の支払い情報表示ごとに作成されるモデル
 */
export const paymentOrders = sqliteTable(
  "PaymentOrder",
  {
    /** 利用者アカウントID */
    userAccountId: text()
      .notNull()
      .references(() => userAccounts.id),
    /** 共通スキーマ */
    ...commonSchema,
  },
  (paymentOrder) => [
    /** ユーザーアカウントIDから検索するためのインデックス */
    index("paymentOrderUserAccountIdIdx").on(paymentOrder.userAccountId),
  ],
);

/**
 * 支払い注文とのリレーション
 */
export const paymentOrderRelations = relations(
  paymentOrders,
  ({ one, many }) => ({
    /** ユーザーアカウント */
    userAccount: one(userAccounts, {
      fields: [paymentOrders.userAccountId],
      references: [userAccounts.id],
    }),
    /** 決済 */
    payments: many(payments),
    /** 支払い注文トークン */
    paymentOrderTokens: many(paymentOrderTokens),
  }),
);

/**
 * CPMの支払い処理画面で発行されたトークン
 */
export const paymentOrderTokens = sqliteTable(
  "PaymentOrderToken",
  {
    /** 支払い注文ID */
    paymentOrderId: text()
      .notNull()
      .references(() => paymentOrders.id),
    /** カード番号 */
    cardNo: text().notNull(),
    /** ワンタイムトークン */
    cardToken: text().notNull(),
    /** トークンを用いた決済でポイントを使用するかどうか（主に CPM 決済で使用） */
    shouldUsePoint: integer("shouldUsePoint", { mode: "boolean" })
      .notNull()
      .default(false),
    /** 共通スキーマ */
    ...commonSchema,
  },
  (paymentOrderToken) => [
    /** 支払い注文IDから検索するためのインデックス */
    index("paymentOrderTokenPaymentOrderIdIdx").on(
      paymentOrderToken.paymentOrderId,
    ),
  ],
);

/**
 * 支払い注文トークンとのリレーション
 */
export const paymentOrderTokenRelations = relations(
  paymentOrderTokens,
  ({ one, many }) => ({
    /** 支払い */
    payments: many(payments),
    /** 支払い注文 */
    paymentOrder: one(paymentOrders, {
      fields: [paymentOrderTokens.paymentOrderId],
      references: [paymentOrders.id],
    }),
  }),
);

/**
 * 決済精算
 */
export const paymentSettlements = sqliteTable(
  "PaymentSettlement",
  {
    /** 決済詳細ID */
    paymentTransactionId: text()
      .notNull()
      .references(() => paymentTransactions.id)
      .unique(),

    /** チャージ金額 */
    chargeAmount: integer().notNull().default(0),
    /** チャージ手数料 */
    chargeFee: integer().notNull().default(0),
    /** チャージ手数料 消費税 */
    chargeFeeConsumptionTax: integer().notNull().default(0),

    /** チャージ取消金額 */
    chargeCancelAmount: integer().notNull().default(0),
    /** チャージ取消手数料 */
    chargeCancelFee: integer().notNull().default(0),
    /** チャージ取消手数料 消費税 */
    chargeCancelFeeConsumptionTax: integer().notNull().default(0),

    /** 決済金額 */
    paymentAmount: integer().notNull().default(0),
    /** 決済手数料 */
    paymentFee: integer().notNull().default(0),
    /** 決済手数料 消費税 */
    paymentFeeConsumptionTax: integer().notNull().default(0),

    /** 決済取消金額 */
    paymentCancelAmount: integer().notNull().default(0),
    /** 決済取消手数料 */
    paymentCancelFee: integer().notNull().default(0),
    /** 決済取消手数料 消費税 */
    paymentCancelFeeConsumptionTax: integer().notNull().default(0),

    /** ポイント決済金額 */
    pointPaymentAmount: integer().notNull().default(0),
    /** ポイント決済手数料 */
    pointPaymentFee: integer().notNull().default(0),

    /** ポイント決済取消金額 */
    pointPaymentCancelAmount: integer().notNull().default(0),
    /** ポイント決済取消手数料 */
    pointPaymentCancelFee: integer().notNull().default(0),

    /** ポイント交換商品（表示型）発行件数 */
    pointRewardIssueCount: integer().notNull().default(0),

    /** ポイント交換商品（表示型）利用金額 */
    pointRewardUsageAmount: integer().notNull().default(0),
    /** @deprecated ポイント交換商品（表示型）利用金額 消費税。クーポン・体験は非課税のため常に0。互換性のために残されています。*/
    pointRewardUsageConsumptionTax: integer().notNull().default(0),

    /** 決済精算日時 */
    settlementAt: integer({ mode: "timestamp_ms" }),

    /** 参照用の加盟店ID（集計用） */
    merchantId: text().references(() => merchants.id),
    /** 参照用の店舗ID（集計用） */
    merchantStoreId: text().references(() => merchantStores.id),

    /** 共通スキーマ */
    ...commonSchema,
  },
  (paymentSettlement) => [
    /** 決済詳細IDから検索するためのインデックス */
    index("paymentSettlementPaymentTransactionIdIdx").on(
      paymentSettlement.paymentTransactionId,
    ),
  ],
);

/**
 * 決済精算とのリレーション
 */
export const paymentSettlementRelations = relations(
  paymentSettlements,
  ({ one }) => ({
    /** 決済詳細 */
    paymentTransaction: one(paymentTransactions, {
      fields: [paymentSettlements.paymentTransactionId],
      references: [paymentTransactions.id],
    }),

    /** 加盟店 */
    merchant: one(merchants, {
      fields: [paymentSettlements.merchantId],
      references: [merchants.id],
    }),

    /** 加盟店店舗 */
    merchantStore: one(merchantStores, {
      fields: [paymentSettlements.merchantStoreId],
      references: [merchantStores.id],
    }),
  }),
);
