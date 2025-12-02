import { relations } from "drizzle-orm";
import {
  index,
  integer,
  real,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";
import { bankAccounts, users } from "./common";
import { commonSchema } from "./core/schema";
import { merchantCoupons } from "./coupon";
import { MerchantStoreGenreOptions } from "./merchant.enum";
import { paymentTransactions, payments } from "./payment";
import { pointEventToMerchantStore, pointRewards } from "./point";
import { ActiveStatusEnum, ActiveStatusOptions } from "./user.enum";

/**
 * 加盟店
 */
export const merchants = sqliteTable(
  "Merchant",
  {
    /** 加盟店カスタムID */
    customId: text().notNull().unique(),
    /** 加盟店の名前 */
    name: text().notNull(),
    /** 代表者指名 */
    representative: text().notNull(),
    /** 代表者指名（ふりがな） */
    representativeKana: text().notNull(),
    /** 電話番号 */
    tel: text().notNull(),
    /** 郵便番号 */
    zip: text().notNull(),
    /** 都道府県 */
    prefecture: text().notNull(),
    /** 市区郡 */
    city: text().notNull(),
    /** 住所１ */
    address1: text().notNull(),
    /** 銀行情報ID */
    bankAccountId: text()
      .notNull()
      .references(() => bankAccounts.id),
    /** ステータス　初期値は非公開。手動で公開に設定する。 */
    status: text({
      enum: ActiveStatusOptions,
    })
      .notNull()
      .default(ActiveStatusEnum.INACTIVE),
    /** 利用できる店舗端末ID */
    terminalIds: text(),
    /** 共通スキーマ */
    ...commonSchema,
  },
  (merchant) => [
    /** カスタムIDから検索するためのインデックス */
    index("merchantCustomIdIdx").on(merchant.customId),
    /** 加盟店名から検索するためのインデックス */
    index("merchantNameIdx").on(merchant.name),
    /** 銀行口座IDから検索するためのインデックス */
    index("merchantBankAccountIdIdx").on(merchant.bankAccountId),
  ],
);

/**
 * 加盟店のリレーション
 */
export const merchantRelations = relations(merchants, ({ one, many }) => ({
  /** 銀行口座 */
  bankAccount: one(bankAccounts, {
    fields: [merchants.bankAccountId],
    references: [bankAccounts.id],
  }),
  /** 店舗 */
  merchantStores: many(merchantStores),
  /** 店舗ユーザー */
  merchantMembers: many(merchantMembers),
  /** 支払い */
  payments: many(payments),
  /** クーポン */
  merchantCoupons: many(merchantCoupons),
  /** ポイント交換商品 */
  pointRewards: many(pointRewards),
}));

/**
 * 加盟店メンバー
 */
export const merchantMembers = sqliteTable(
  "MerchantMember",
  {
    /** ユーザーID */
    userId: text()
      .unique()
      .notNull()
      .references(() => users.id),
    /** 加盟店ID */
    merchantId: text()
      .notNull()
      .references(() => merchants.id),
    /** 名前 */
    name: text().notNull(),
    /** ふりがな */
    nameKana: text().notNull(),
    /** ステータス */
    status: text({
      enum: ActiveStatusOptions,
    })
      .notNull()
      .default(ActiveStatusEnum.ACTIVE),
    /** 共通スキーマ */
    ...commonSchema,
  },
  (merchantMember) => [
    /** ユーザーIDから検索するためのインデックス */
    index("merchantMemberUserIdIdx").on(merchantMember.userId),
    /** 加盟店IDから検索するためのインデックス */
    index("merchantMemberMerchantIdIdx").on(merchantMember.merchantId),
  ],
);

/**
 * 加盟店メンバーとのリレーション
 */
export const merchantMemberRelations = relations(
  merchantMembers,
  ({ one }) => ({
    /** ユーザー */
    user: one(users, {
      fields: [merchantMembers.userId],
      references: [users.id],
    }),
    /** 加盟店 */
    merchant: one(merchants, {
      fields: [merchantMembers.merchantId],
      references: [merchants.id],
    }),
  }),
);

/**
 * 加盟店の店舗
 */
export const merchantStores = sqliteTable(
  "MerchantStore",
  {
    /** 加盟店ID */
    merchantId: text()
      .notNull()
      .references(() => merchants.id),
    /** 店舗名 */
    name: text().notNull(),
    /** ステータス */
    status: text({
      enum: ActiveStatusOptions,
    })
      .notNull()
      .default(ActiveStatusEnum.ACTIVE),
    /** 店舗ジャンル */
    genre: text({
      enum: MerchantStoreGenreOptions,
    }).notNull(),
    /** 説明 */
    description: text().notNull(),
    /** 郵便番号 */
    zip: text().notNull(),
    /** 都道府県 */
    prefecture: text().notNull(),
    /** 市区郡 */
    city: text().notNull(),
    /** 住所１ */
    address1: text().notNull(),
    /** Google Map URL */
    googleMapUrl: text().notNull(),
    /** 位置情報緯度 */
    latitude: real(),
    /** 位置情報経度 */
    longitude: real(),
    /** アクセス */
    access: text(),
    /** 電話番号 */
    tel: text().notNull(),
    /** 問い合わせ先メールアドレス
     * [NOTE]
     * 2025/06 仕様変更により、メールアドレスが必須ではなくなった。
     * ただし、DB変更でインデックスの総張り替えを避けるため、未入力時は空文字列を保存して対応している。
     */
    email: text().notNull(),
    /** 端末ID */
    terminalId: text().notNull().unique(),
    /** 店舗URL */
    url: text(),
    /** 定休日 */
    closedDay: text(),
    /** 営業時間 */
    businessHours: text(),
    /** 公開フラグ */
    published: integer("published", { mode: "boolean" })
      .notNull()
      .default(false),
    /** 公開フラグ更新日時 */
    publishedChangedAt: integer({ mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
    /** 共通スキーマ */
    ...commonSchema,
  },
  (merchantStore) => [
    /** 加盟店IDから検索するためのインデックス */
    index("merchantStoreMerchantIdIdx").on(merchantStore.merchantId),
    /** 加盟店IDと店舗名から検索するためのインデックス */
    index("merchantStoreNameIdx").on(
      merchantStore.merchantId,
      merchantStore.name,
    ),
    /** 加盟店IDとジャンルから検索するためのインデックス */
    index("merchantStoreGenreIdx").on(
      merchantStore.merchantId,
      merchantStore.genre,
    ),
    /** 加盟店IDと端末IDから検索するためのインデックス */
    index("merchantStoreTerminalIdIdx").on(
      merchantStore.merchantId,
      merchantStore.terminalId,
    ),
    /** 加盟店IDと作成日時から検索するためのインデックス */
    index("merchantStoreCreatedAtIdx").on(
      merchantStore.merchantId,
      merchantStore.createdAt,
    ),
  ],
);

/**
 * 加盟店店舗とのリレーション
 */
export const merchantStoreRelations = relations(
  merchantStores,
  ({ one, many }) => ({
    /** 加盟店 */
    merchant: one(merchants, {
      fields: [merchantStores.merchantId],
      references: [merchants.id],
    }),
    /** 店舗担当者 */
    merchantStoreMember: one(merchantStoreMembers, {
      fields: [merchantStores.id],
      references: [merchantStoreMembers.merchantStoreId],
    }),
    /** 決済実績 */
    payments: many(payments),
    /** 決済詳細 */
    paymentTransactions: many(paymentTransactions),
    /** クーポン */
    merchantCoupons: many(merchantCoupons),
    /** ポイントイベントと店舗のリレーション */
    pointEventToMerchantStores: many(pointEventToMerchantStore),
  }),
);

/**
 * 加盟店店舗担当者
 */
export const merchantStoreMembers = sqliteTable(
  "MerchantStoreMember",
  {
    /** 加盟店店舗Id */
    merchantStoreId: text()
      .notNull()
      .references(() => merchantStores.id),
    /** ユーザーID */
    userId: text().notNull(),
    /** 名前 */
    name: text().notNull(),
    /** ふりがな */
    nameKana: text().notNull(),
    /** ステータス */
    status: text({
      enum: ActiveStatusOptions,
    })
      .notNull()
      .default(ActiveStatusEnum.ACTIVE),
    /** 共通スキーマ */
    ...commonSchema,
  },
  (merchantStoreMember) => [
    /** 店舗IDとユーザーIDの一意制約インデックス */
    uniqueIndex("merchantStoreMemberUnique").on(
      merchantStoreMember.merchantStoreId,
      merchantStoreMember.userId,
    ),
    /** 店舗IDから検索するためのインデックス */
    index("merchantStoreIdIdx").on(merchantStoreMember.merchantStoreId),
    /** ユーザーIDから検索するためのインデックス */
    index("storeUserIdIdx").on(merchantStoreMember.userId),
  ],
);

/**
 * 店舗担当者とのリレーション
 */
export const merchantStoreMemberRelations = relations(
  merchantStoreMembers,
  ({ one }) => ({
    /** 加盟店店舗 */
    merchantStore: one(merchantStores, {
      fields: [merchantStoreMembers.merchantStoreId],
      references: [merchantStores.id],
    }),
    /** ユーザー */
    user: one(users, {
      fields: [merchantStoreMembers.userId],
      references: [users.id],
    }),
  }),
);
