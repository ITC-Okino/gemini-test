import { relations } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { commonSchema } from "./core/schema";
import {
  CouponStatusEnum,
  CouponStatusOptions,
  MerchantCouponTypeEnum,
  MerchantCouponTypeOptions,
  MerchantCouponUsageStatusEnum,
  MerchantCouponUsageStatusOptions,
} from "./coupon.enum";
import { merchantStores, merchants } from "./merchant";
import { userAccounts } from "./user";

/**
 * クーポン
 */
export const merchantCoupons = sqliteTable(
  "MerchantCoupon",
  {
    /** クーポン名 */
    name: text().notNull(),
    /** クーポン種別 */
    type: text("type", { enum: MerchantCouponTypeOptions })
      .notNull()
      .default(MerchantCouponTypeEnum.DISPLAY),
    /** 割引金額 */
    discountAmount: integer().notNull(),
    /** 説明文 */
    description: text().notNull(),
    /** 利用期限 */
    expiresAt: integer({ mode: "timestamp_ms" }).notNull(),
    /** 利用条件 */
    terms: text(),
    /** 注意事項 */
    notes: text(),
    /** ステータス */
    status: text("status", { enum: CouponStatusOptions })
      .notNull()
      .default(CouponStatusEnum.INACTIVE),
    /** 加盟店ID */
    merchantId: text()
      .notNull()
      .references(() => merchants.id),
    /** 加盟店店舗ID */
    merchantStoreId: text().references(() => merchantStores.id),
    /** 公開フラグ更新日時 */
    publishedChangedAt: integer({ mode: "timestamp_ms" }).$defaultFn(
      () => new Date(),
    ),
    /** 共通スキーマ */
    ...commonSchema,
  },
  (coupon) => [
    /** クーポン名から検索するためのインデックス */
    index("merchantCouponNameIdx").on(coupon.name),
    /** クーポン種別から検索するためのインデックス */
    index("merchantCouponTypeIdx").on(coupon.type),
    /** 加盟店IDから検索するためのインデックス */
    index("merchantCouponMerchantIdIdx").on(coupon.merchantId),
    /** 有効期限から検索するためのインデックス */
    index("merchantCouponExpiresAtIdx").on(coupon.expiresAt),
  ],
);

/**
 * クーポンのリレーション
 */
export const merchantCouponRelations = relations(
  merchantCoupons,
  ({ one, many }) => ({
    /** 加盟店 */
    merchant: one(merchants, {
      fields: [merchantCoupons.merchantId],
      references: [merchants.id],
    }),
    /** 加盟店店舗 */
    merchantStore: one(merchantStores, {
      fields: [merchantCoupons.merchantStoreId],
      references: [merchantStores.id],
    }),
    /** クーポン利用履歴 */
    merchantCouponUsages: many(merchantCouponUsages),
  }),
);

/**
 * クーポン利用履歴
 */
export const merchantCouponUsages = sqliteTable(
  "MerchantCouponUsage",
  {
    /** クーポンID */
    merchantCouponId: text()
      .notNull()
      .references(() => merchantCoupons.id),
    /** 利用者アカウントID */
    userAccountId: text()
      .notNull()
      .references(() => userAccounts.id),
    /** 利用者名（userAccount.nameのコピー） */
    name: text().notNull(),
    /** 利用店舗名（merchantStore.nameのコピー） */
    merchantStoreName: text(),
    /** 割引金額 */
    discountAmount: integer(),
    /** クーポン取得日時 */
    acquiredAt: integer({ mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
    /** クーポン利用日時 */
    usedAt: integer({ mode: "timestamp_ms" }),
    /** ステータス */
    status: text("status", { enum: MerchantCouponUsageStatusOptions })
      .notNull()
      .default(MerchantCouponUsageStatusEnum.UNUSED),
    /** 共通スキーマ */
    ...commonSchema,
  },
  (usage) => [
    /** クーポンIDから検索するためのインデックス */
    index("merchantCouponUsageMerchantCouponIdIdx").on(usage.merchantCouponId),
    /** ユーザーアカウントIDから検索するためのインデックス */
    index("merchantCouponUsageUserAccountIdIdx").on(usage.userAccountId),
    /** ステータスから検索するためのインデックス */
    index("merchantCouponUsageStatusIdx").on(usage.status),
    /** 取得日時から検索するためのインデックス */
    index("merchantCouponUsageAcquiredAtIdx").on(usage.acquiredAt),
    /** 利用日時から検索するためのインデックス */
    index("merchantCouponUsageUsedAtIdx").on(usage.usedAt),
  ],
);

/**
 * クーポン利用履歴のリレーション
 */
export const merchantCouponUsageRelations = relations(
  merchantCouponUsages,
  ({ one }) => ({
    /** クーポン */
    merchantCoupon: one(merchantCoupons, {
      fields: [merchantCouponUsages.merchantCouponId],
      references: [merchantCoupons.id],
    }),
    /** 利用者アカウント */
    userAccount: one(userAccounts, {
      fields: [merchantCouponUsages.userAccountId],
      references: [userAccounts.id],
    }),
  }),
);
