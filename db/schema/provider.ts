import { relations } from "drizzle-orm";
import {
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";
import { users } from "./common";
import { commonSchema } from "./core/schema";
import {
  ProviderMemberRoleEnum,
  ProviderMemberRoleOptions,
} from "./provider.enum";
import { ActiveStatusEnum, ActiveStatusOptions } from "./user.enum";

/**
 * 自治体メンバーのロール
 */
export const providerMembers = sqliteTable(
  "ProviderMember",
  {
    /** ユーザーID */
    userId: text()
      .unique()
      .notNull()
      .references(() => users.id),
    /** 任意で決定するID */
    customId: text(),
    /** 名前 */
    name: text(),
    /** ふりがな */
    nameKana: text(),
    /** ロール */
    role: text({
      enum: ProviderMemberRoleOptions,
    })
      .notNull()
      .default(ProviderMemberRoleEnum.MEMBER),
    /** ステータス */
    status: text({
      enum: ActiveStatusOptions,
    })
      .notNull()
      .default(ActiveStatusEnum.ACTIVE),
    /** 共通スキーマ */
    ...commonSchema,
  },
  (providerMember) => [
    /** ユーザーIDから検索するためのインデックス */
    uniqueIndex("userUniqueIdx").on(providerMember.userId),
    /** 自治体IDから検索するためのインデックス */
    index("providerMemberIdIdx").on(providerMember.userId),
  ],
);

/**
 * 自治体のユーザーとのリレーション
 */
export const providerMemberRelations = relations(
  providerMembers,
  ({ one }) => ({
    /** ユーザー */
    user: one(users, {
      fields: [providerMembers.userId],
      references: [users.id],
    }),
  }),
);

/**
 * 自治体毎のアラート設定
 */
export const providerAlerts = sqliteTable("ProviderAlert", {
  /** 残りカード枚数アラート閾値 */
  cardStock: integer("cardStock").notNull(),
  /** 最後にアラート通知した日時。1週間内の再送を防ぐ */
  lastNotifiedAt: integer({ mode: "timestamp_ms" }),
  /** 共通スキーマ */
  ...commonSchema,
});

/**
 * 利用可能なカードの一覧（導入企業ごと または デジタルギフトごとのカード在庫）
 */
export const providerCardStocks = sqliteTable(
  "ProviderCardStock",
  {
    /** カード番号 */
    cardNo: text().notNull().unique(),
    /** カードをactivateするためのPINコード */
    pinCode: text().notNull(),
    /** activate済みかどうか */
    activated: integer("activated", { mode: "boolean" })
      .notNull()
      .default(false),
    /** activateされた日次 */
    activatedAt: integer({ mode: "timestamp_ms" }),
    /** アクティベートに失敗したカード */
    invalid: integer("invalid", { mode: "boolean" }).notNull().default(false),
    /** 削除フラグ */
    deleted: integer("deleted", { mode: "boolean" }).notNull().default(false),
    /** 共通スキーマ */
    ...commonSchema,
  },
  (providerCardStock) => [
    /** アクティベーション状態、削除状態、無効状態から検索するためのインデックス */
    index("activatedDeletedInvalidIdx").on(
      providerCardStock.activated,
      providerCardStock.deleted,
      providerCardStock.invalid,
    ),
    /** カード番号とステータスから検索するためのインデックス */
    index("activatedDeletedInvalidCardNoIdx").on(
      providerCardStock.activated,
      providerCardStock.deleted,
      providerCardStock.invalid,
      providerCardStock.cardNo,
    ),
  ],
);

/**
 * カードの一括アップロード履歴
 */
export const providerCardStockUploads = sqliteTable(
  "ProviderCardStockUpload",
  {
    /** デジタルギフトID (デジタルギフトごとのカード在庫の場合) */
    digitalGiftId: text(),
    /** アップロードの操作ごとに採番するID */
    operationId: text().notNull(),
    /** カードアップロードの操作（追加、削除） */
    operation: text({ enum: ["ADD", "DELETE"] })
      .notNull()
      .default("ADD"),
    /** ステータス */
    status: text({
      enum: ["PENDING", "PROCESSING", "SUCCESS", "FAILED", "CANCELED"],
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
  (providerCardStockUpload) => [
    /** 操作IDと開始カード番号の一意制約インデックス */
    uniqueIndex("operationIdStartCardNoUnique").on(
      providerCardStockUpload.operationId,
      providerCardStockUpload.startCardNo,
    ),
    /** アップロード日時から検索するためのインデックス */
    index("uploadedAtIdx").on(providerCardStockUpload.uploadedAt),
    /** アップロードしたユーザーIDから検索するためのインデックス */
    index("uploadedByIdIdx").on(providerCardStockUpload.uploadedById),
    /** 操作IDから検索するためのインデックス */
    index("operationIdIdx").on(providerCardStockUpload.operationId),
    /** デジタルギフトIDから検索するためのインデックス */
    index("digitalGiftIdIdx").on(providerCardStockUpload.digitalGiftId),
  ],
);

/**
 * 自治体のカード在庫アップロードとのリレーション
 */
export const providerCardStockUploadRelations = relations(
  providerCardStockUploads,
  ({ one }) => ({
    /** ユーザー */
    user: one(users, {
      fields: [providerCardStockUploads.uploadedById],
      references: [users.id],
    }),
  }),
);

/**
 * 自治体の部門
 */
export const providerDivisions = sqliteTable("ProviderDivision", {
  /** カスタム部門ID */
  customId: text().notNull().unique(),
  /** 部門名 */
  name: text().notNull(),
  /** 署名（リッチテキストのコンテンツ） */
  signature: text(),
  /** 共通スキーマ */
  ...commonSchema,
});
