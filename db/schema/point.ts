/** ポイント関連テーブル */
import { relations } from "drizzle-orm";
import {
  index,
  integer,
  real,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";
import { users } from "./common";
import { commonSchema } from "./core/schema";
import { merchantStores, merchants } from "./merchant";
import { payments } from "./payment";
import {
  OPGiftCardStockUploadOperationOptions,
  OPGiftCardStockUploadStatusOptions,
  PointEventApplicationStatusOptions,
  PointEventPointConditionEnum,
  PointEventPointConditionOptions,
  PointRewardApplicationStatusOptions,
  PointRewardCategoryOptions,
} from "./point.enum";
import { providerDivisions } from "./provider";
import { ActiveStatusEnum, ActiveStatusOptions } from "./user.enum";

/**
 * ポイント種別
 */
export const pointCategories = sqliteTable(
  "PointCategory",
  {
    name: text().notNull().unique(),
    /** 固定表示 */
    fixed: integer("fixed", { mode: "boolean" }).notNull().default(false),
    /** 表示優先度 */
    displayOrder: integer().notNull(),
    /** 説明 */
    description: text().notNull(),
    /** 共通スキーマ */
    ...commonSchema,
  },
  (pointCategory) => [
    /** ポイント種別名から検索するためのインデックス */
    index("pointCategoryNameIdx").on(pointCategory.name),
    /** 表示優先度から検索するためのインデックス */
    index("pointCategoryDisplayOrderIdx").on(pointCategory.displayOrder),
  ],
);

/**
 * ポイントタイプのリレーション
 */
export const pointCategoryRelations = relations(
  pointCategories,
  ({ many }) => ({
    /** ポイントイベント */
    events: many(pointEvents),
  }),
);

/**
 * ポイントイベント
 */
export const pointEvents = sqliteTable(
  "PointEvent",
  {
    /** イベント名 */
    name: text().notNull(),
    /** 申請ステータス */
    applicationStatus: text({
      enum: PointEventApplicationStatusOptions,
    }),
    /** 獲得ポイント数 */
    rewardPoint: integer().notNull(),
    /** 部門 */
    providerDivisionId: text().references(() => providerDivisions.id),
    /** ポイント種別 */
    pointCategoryId: text()
      .notNull()
      .references(() => pointCategories.id),
    /** ポイント付与条件 */
    pointCondition: text({
      enum: PointEventPointConditionOptions,
    })
      .notNull()
      .default(PointEventPointConditionEnum.ONCE_PER_DAY),
    /** 作成加盟店 */
    merchantId: text().references(() => merchants.id),
    /** 上限ポイント数 */
    limitPoint: integer().notNull(),
    /** 有効期間from */
    validFrom: integer({ mode: "timestamp_ms" }).notNull(),
    /** 有効期間to */
    validTo: integer({ mode: "timestamp_ms" }).notNull(),
    /** 位置情報緯度 */
    latitude: real(),
    /** 位置情報経度 */
    longitude: real(),
    /** 備考 */
    description: text().notNull(),
    /** 共通スキーマ */
    ...commonSchema,
  },
  (pointEvent) => [
    /** イベント名から検索するためのインデックス */
    index("pointEventNameIdx").on(pointEvent.name),
    /** 開始日時から検索するためのインデックス */
    index("pointEventValidFromIdx").on(pointEvent.validFrom),
    /** 終了日時から検索するためのインデックス */
    index("pointEventValidToIdx").on(pointEvent.validTo),
    /** ポイント種別から検索するためのインデックス */
    index("pointEventPointCategoryIdIdx").on(pointEvent.pointCategoryId),
    /** 加盟店IDから検索するためのインデックス */
    index("pointEventMerchantIdIdx").on(pointEvent.merchantId),
  ],
);

/** ポイントイベントのリレーション */
export const pointEventRelations = relations(pointEvents, ({ one, many }) => ({
  /** Payment */
  payments: many(payments),
  /** ポイント種別 */
  pointCategories: one(pointCategories, {
    fields: [pointEvents.pointCategoryId],
    references: [pointCategories.id],
  }),
  /** ポイント獲得イベントの付随情報（位置情報） */
  pointEventLocations: many(pointEventLocations),
  /** 部門 */
  providerDivisions: one(providerDivisions, {
    fields: [pointEvents.providerDivisionId],
    references: [providerDivisions.id],
  }),
  /** 作成加盟店 */
  merchants: one(merchants, {
    fields: [pointEvents.merchantId],
    references: [merchants.id],
  }),
  /** ポイントイベントと店舗のリレーション */
  pointEventToMerchantStores: many(pointEventToMerchantStore),
}));

/**
 * ポイント獲得イベントの付随情報（対象店舗）
 */
export const pointEventToMerchantStore = sqliteTable(
  "PointEventToMerchantStore",
  {
    /** ポイントイベント */
    pointEventId: text().references(() => pointEvents.id),
    /** 店舗 */
    merchantStoreId: text().references(() => merchantStores.id),
    /** 共通スキーマ */
    ...commonSchema,
  },
  (pointEventToMerchantStore) => [
    /** ポイントイベントIDから検索するためのインデックス */
    index("pointEventToMerchantStorePointEventIdIdx").on(
      pointEventToMerchantStore.pointEventId,
    ),
  ],
);

/** ポイント獲得イベントの付随情報（対象店舗）のリレーション */
export const pointEventToMerchantStoreRelations = relations(
  pointEventToMerchantStore,
  ({ one }) => ({
    /** ポイントイベント */
    pointEvent: one(pointEvents, {
      fields: [pointEventToMerchantStore.pointEventId],
      references: [pointEvents.id],
    }),
    /** 店舗 */
    merchantStore: one(merchantStores, {
      fields: [pointEventToMerchantStore.merchantStoreId],
      references: [merchantStores.id],
    }),
  }),
);

/** ポイント獲得イベントの付随情報（位置情報） */
export const pointEventLocations = sqliteTable(
  "PointEventLocation",
  {
    /** ポイントイベント */
    pointEventId: text().references(() => pointEvents.id),
    /** 位置情報緯度 */
    latitude: real(),
    /** 位置情報経度 */
    longitude: real(),
    /** 共通スキーマ */
    ...commonSchema,
  },
  (pointEventLocation) => [
    /** ポイントイベントIDから検索するためのインデックス */
    index("pointEventLocationPointEventIdIdx").on(
      pointEventLocation.pointEventId,
    ),
  ],
);

/** ポイント獲得イベントの付随情報（位置情報）のリレーション */
export const pointEventLocationRelations = relations(
  pointEventLocations,
  ({ one }) => ({
    /** ポイントイベント */
    pointEvents: one(pointEvents, {
      fields: [pointEventLocations.pointEventId],
      references: [pointEvents.id],
    }),
  }),
);

/**
 * ポイント交換商品
 */
export const pointRewards = sqliteTable(
  "PointReward",
  {
    /** 商品名 */
    name: text().notNull(),
    /** 部門 */
    providerDivisionId: text().references(() => providerDivisions.id),
    /** 商品画像URL */
    image: text().notNull(),
    /** 商品種別 */
    category: text({ enum: PointRewardCategoryOptions }).notNull(),
    /** 対象加盟店 */
    merchantId: text().references(() => merchants.id),
    /** 対象店舗 */
    merchantStoreId: text().references(() => merchantStores.id),
    /** 上限商品数 */
    limitCount: integer(),
    /** 交換ポイント数 */
    requiredPoint: integer().notNull(),
    /** 交換終了日 */
    rewardEndAt: integer({ mode: "timestamp_ms" }).notNull(),
    /** 利用期限 */
    validUntil: integer({ mode: "timestamp_ms" }),
    /** 詳細 */
    description: text().notNull(),
    /** 注意事項 */
    notice: text(),
    /** 公開ステータス 初期値は非公開。手動で公開に設定する。 */
    status: text({
      enum: ActiveStatusOptions,
    })
      .notNull()
      .default(ActiveStatusEnum.INACTIVE),
    /** 申請ステータス */
    applicationStatus: text({
      enum: PointRewardApplicationStatusOptions,
    }),
    /** 却下理由 */
    rejectionReason: text(),
    /** 作成加盟店 */
    createdByMerchantId: text().references(() => merchants.id),
    /** 共通スキーマ */
    ...commonSchema,
  },
  (pointReward) => [
    /** 商品名から検索するためのインデックス */
    index("pointRewardNameIdx").on(pointReward.name),
    /** 商品種別から検索するためのインデックス */
    index("pointRewardCategoryIdx").on(pointReward.category),
    /** 交換終了日から検索するためのインデックス */
    index("pointRewardRewardEndAtIdx").on(pointReward.rewardEndAt),
    /** 利用期限から検索するためのインデックス */
    index("pointRewardValidUntilIdx").on(pointReward.validUntil),
    /** 対象加盟店IDから検索するためのインデックス */
    index("pointRewardMerchantIdIdx").on(pointReward.merchantId),
  ],
);

/** ポイント交換商品のリレーション */
export const pointRewardRelations = relations(
  pointRewards,
  ({ one, many }) => ({
    /** Payment */
    payments: many(payments),
    /** ポイント交換実績 */
    pointRewardShipments: many(pointRewardShipments),
    /** ポイント交換利用済み実績 */
    pointRewardUsage: many(pointRewardUsage),
    /** ポイント交換寄付実績 */
    pointRewardDonation: many(pointRewardDonation),
    /** OPギフト交換実績 */
    pointRewardOPGift: many(pointRewardOPGift),
    /** 対象加盟店 */
    merchant: one(merchants, {
      fields: [pointRewards.merchantId],
      references: [merchants.id],
    }),
  }),
);

/**
 * 利用者によるポイント交換出荷実績
 */
export const pointRewardShipments = sqliteTable(
  "PointRewardShipment",
  {
    /** ポイント交換商品 */
    pointRewardId: text().references(() => pointRewards.id),
    /** 交換数 */
    count: integer().notNull(),
    /** お届け先　名前 */
    name: text().notNull(),
    /** お届け先　郵便番号 */
    zip: text().notNull(),
    /** お届け先　都道府県 */
    prefecture: text().notNull(),
    /** お届け先　市区町村 */
    city: text().notNull(),
    /** お届け先　番地、建物名 */
    address1: text().notNull(),
    /** 発送済み */
    shipped: integer("shipped", { mode: "boolean" }).notNull().default(false),
    /** 発送日時 */
    shippedAt: integer({ mode: "timestamp_ms" }),
    /** 共通スキーマ */
    ...commonSchema,
  },
  (pointRewardShipment) => [
    /** 発送済みフラグから検索するためのインデックス */
    index("pointRewardShipmentShippedIdx").on(pointRewardShipment.shipped),
  ],
);

/** ポイント交換出荷実績のリレーション */
export const pointRewardShipmentRelations = relations(
  pointRewardShipments,
  ({ one }) => ({
    /** ポイント交換商品 */
    pointRewards: one(pointRewards, {
      fields: [pointRewardShipments.pointRewardId],
      references: [pointRewards.id],
    }),
  }),
);

/** ポイント交換商品利用済み実績（商品以外の場合：クーポン、体験） */
export const pointRewardUsage = sqliteTable(
  "PointRewardUsage",
  {
    /** ポイント交換商品 */
    pointRewardId: text().references(() => pointRewards.id),
    /** 利用者 名前 */
    name: text().notNull(),
    /** 利用済み */
    used: integer("used", { mode: "boolean" }).notNull().default(false),
    /** 利用日 */
    usedAt: integer({ mode: "timestamp_ms" }),
    /** 利用店舗名 */
    merchantStoreName: text(),
    /** 共通スキーマ */
    ...commonSchema,
  },
  (pointRewardUsage) => [
    /** 利用済みフラグから検索するためのインデックス */
    index("pointRewardUsageUsedIdx").on(pointRewardUsage.used),
  ],
);

/** ポイント交換商品利用済み実績のリレーション */
export const pointRewardUsageRelations = relations(
  pointRewardUsage,
  ({ one }) => ({
    /** ポイント交換商品 */
    pointRewards: one(pointRewards, {
      fields: [pointRewardUsage.pointRewardId],
      references: [pointRewards.id],
    }),
  }),
);

/** ポイント交換商品寄付実績 */
export const pointRewardDonation = sqliteTable("PointRewardDonation", {
  /** ポイント交換商品 */
  pointRewardId: text().references(() => pointRewards.id),
  /** 寄付者名 */
  name: text().notNull(),
  /** 寄付数 */
  count: integer().notNull().default(1),
  /** 共通スキーマ */
  ...commonSchema,
});

/** ポイント交換商品寄付実績のリレーション */
export const pointRewardDonationRelations = relations(
  pointRewardDonation,
  ({ one }) => ({
    /** ポイント交換商品 */
    pointRewards: one(pointRewards, {
      fields: [pointRewardDonation.pointRewardId],
      references: [pointRewards.id],
    }),
  }),
);

/**
 * OPギフト交換実績
 */
export const pointRewardOPGift = sqliteTable("PointRewardOPGift", {
  /** ポイント交換商品ID */
  pointRewardId: text()
    .notNull()
    .references(() => pointRewards.id),
  /** 割り当てられたOPギフトコード */
  giftCode: text().notNull(),
  /** 交換有効期限 */
  expiresAt: integer({ mode: "timestamp_ms" }).notNull(),
  /** 有効期限ラベル */
  expirationLabel: text().notNull(),
  /** 共通スキーマ */
  ...commonSchema,
});

/** OPギフト交換実績のリレーション */
export const pointRewardOPGiftRelations = relations(
  pointRewardOPGift,
  ({ one }) => ({
    /** ポイント交換商品 */
    pointReward: one(pointRewards, {
      fields: [pointRewardOPGift.pointRewardId],
      references: [pointRewards.id],
    }),
  }),
);

/**
 * OPギフトコード在庫
 */
export const pointRewardOPGiftCardStocks = sqliteTable(
  "OPGiftCardStock",
  {
    /** ギフトコード（8桁英数字） */
    giftCode: text().notNull().unique(),
    /** ポイント数（optional、メモとして保存） */
    point: integer(),
    /** どのポイント交換商品(OP_GIFT)に紐づくか */
    pointRewardId: text()
      .notNull()
      .references(() => pointRewards.id),
    /** activate済みかどうか（使用済みフラグ） */
    activated: integer("activated", { mode: "boolean" })
      .notNull()
      .default(false),
    /** activateされた日時（使用日時） */
    activatedAt: integer({ mode: "timestamp_ms" }),
    /** 削除フラグ */
    deleted: integer("deleted", { mode: "boolean" }).notNull().default(false),
    /** 共通スキーマ */
    ...commonSchema,
  },
  (opGiftCardStock) => [
    /** アクティベーション状態、削除状態から検索するためのインデックス */
    index("opGiftActivatedDeletedIdx").on(
      opGiftCardStock.activated,
      opGiftCardStock.deleted,
    ),
    /** 商品ID、アクティベーション状態、削除状態から検索するためのインデックス */
    index("opGiftRewardActivatedDeletedIdx").on(
      opGiftCardStock.pointRewardId,
      opGiftCardStock.activated,
      opGiftCardStock.deleted,
    ),
  ],
);

/**
 * OPギフトコードの一括アップロード履歴
 */
export const pointRewardOPGiftCardStockUploads = sqliteTable(
  "OPGiftCardStockUpload",
  {
    /** アップロードの操作ごとに採番するID */
    operationId: text().notNull(),
    /** どのポイント交換商品(OP_GIFT)に紐づくか */
    pointRewardId: text()
      .notNull()
      .references(() => pointRewards.id),
    /** カードアップロードの操作（追加、削除） */
    operation: text({
      enum: OPGiftCardStockUploadOperationOptions,
    })
      .notNull()
      .default("ADD"),
    /** ステータス */
    status: text({
      enum: OPGiftCardStockUploadStatusOptions,
    })
      .notNull()
      .default("PENDING"),
    /** バッチの最初の行のカード番号 */
    startCardNo: text().notNull(),
    /** バッチの最後の行のカード番号 */
    endCardNo: text().notNull(),
    /** レコード件数 */
    recordCount: integer("recordCount").notNull(),
    /** 実際に追加、削除された件数 */
    processed: integer("processed").notNull().default(0),
    /** アップロード完了した日時 */
    uploadedAt: integer({ mode: "timestamp_ms" }),
    /** アップロードしたユーザー */
    uploadedById: text()
      .notNull()
      .references(() => users.id),
    /** 共通スキーマ */
    ...commonSchema,
  },
  (opGiftCardStockUpload) => [
    /** 操作IDと開始カード番号の一意制約インデックス */
    uniqueIndex("opGiftOperationIdStartCardNoUnique").on(
      opGiftCardStockUpload.operationId,
      opGiftCardStockUpload.startCardNo,
    ),
    /** アップロード日時から検索するためのインデックス */
    index("opGiftUploadedAtIdx").on(opGiftCardStockUpload.uploadedAt),
    /** アップロードしたユーザーIDから検索するためのインデックス */
    index("opGiftUploadedByIdIdx").on(opGiftCardStockUpload.uploadedById),
    /** 操作IDから検索するためのインデックス */
    index("opGiftOperationIdIdx").on(opGiftCardStockUpload.operationId),
  ],
);

/**
 * OPギフトコード在庫アップロードとのリレーション
 */
export const pointRewardOPGiftCardStockUploadRelations = relations(
  pointRewardOPGiftCardStockUploads,
  ({ one }) => ({
    /** ユーザー */
    user: one(users, {
      fields: [pointRewardOPGiftCardStockUploads.uploadedById],
      references: [users.id],
    }),
  }),
);

/**
 * OPギフト在庫アラート設定
 * 商品ごとのアラート閾値を管理する
 */
export const pointRewardOPGiftAlerts = sqliteTable("PointRewardOPGiftAlert", {
  /** ポイント交換商品ID（1対1） */
  pointRewardId: text()
    .notNull()
    .unique()
    .references(() => pointRewards.id),
  /** アラート閾値（この枚数以下で通知） */
  alertThreshold: integer().notNull().default(100),
  /** 最終通知日時 */
  lastNotifiedAt: integer({ mode: "timestamp_ms" }),
  /** 共通スキーマ */
  ...commonSchema,
});

/**
 * OPギフト在庫アラート設定のリレーション
 */
export const pointRewardOPGiftAlertRelations = relations(
  pointRewardOPGiftAlerts,
  ({ one }) => ({
    /** ポイント交換商品 */
    pointReward: one(pointRewards, {
      fields: [pointRewardOPGiftAlerts.pointRewardId],
      references: [pointRewards.id],
    }),
  }),
);
