import { relations } from "drizzle-orm";
import {
  index,
  integer,
  primaryKey,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";
import { ApiLogTypeOptions, BankAccountTypeOptions } from "./common.enum";
import { commonSchema, commonSchemaWithoutId } from "./core/schema";
import { merchantMembers, merchantStoreMembers, merchants } from "./merchant";
import { oauthAccessTokens, oauthApplications, oauthConsents } from "./oauth";
import { providerCardStockUploads, providerMembers } from "./provider";
import { userAccounts, userPersonalizations } from "./user";

//// 以下 better-auth のテーブル定義 ////

/**
 * @see {@link https://www.better-auth.com/docs/adapters/drizzle | better-auth のテーブル定義}
 * @see {@link https://www.better-auth.com/docs/guides/optimizing-for-performance | better-auth の最適化}
 */

/**
 * ユーザー。
 */
export const users = sqliteTable("Users", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name"),
  email: text("email").unique(),
  emailVerified: integer("emailVerified", { mode: "boolean" }),
  image: text("image"),
  ...commonSchemaWithoutId,
});

/**
 * ユーザーのリレーション。
 */
export const userRelations = relations(users, ({ one, many }) => ({
  /** アカウント */
  userAuthAccounts: many(userAuthAccounts),
  /** アカウント (廃止) */
  accounts: many(accounts),
  /** セッション */
  userAuthSessions: many(userAuthSessions),
  /** セッション (廃止) */
  sessions: many(sessions),
  /** OAuth アプリケーション */
  oauthApplications: many(oauthApplications),
  /** OAuth アクセストークン */
  oauthAccessTokens: many(oauthAccessTokens),
  /** OAuth 同意情報 */
  oauthConsents: many(oauthConsents),
  /** 自治体のユーザー */
  providerMember: one(providerMembers, {
    fields: [users.id],
    references: [providerMembers.userId],
  }),
  /** 自治体のカード在庫アップロード */
  providerCardStockUploads: many(providerCardStockUploads),
  /** 加盟店メンバー */
  merchantMember: one(merchantMembers, {
    fields: [users.id],
    references: [merchantMembers.userId],
  }),
  /** 店舗担当者 */
  merchantStoreMembers: many(merchantStoreMembers),
  /** ユーザーアカウント */
  userAccount: one(userAccounts, {
    fields: [users.id],
    references: [userAccounts.userId],
  }),
  /** ユーザーパーソナル情報 */
  userPersonalization: one(userPersonalizations, {
    fields: [users.id],
    references: [userPersonalizations.userAccountId],
  }),
}));

/**
 * 認証アカウント。
 */
export const userAuthAccounts = sqliteTable(
  "userAuthAccounts",
  {
    accountId: text().notNull(),
    providerId: text().notNull(),
    userId: text()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    accessToken: text(),
    refreshToken: text(),
    idToken: text(),
    accessTokenExpiresAt: integer({ mode: "timestamp_ms" }),
    refreshTokenExpiresAt: integer({ mode: "timestamp_ms" }),
    scope: text(),
    password: text(),
    ...commonSchema,
  },
  // NOTE: 現状 id, userId は PK or UQ であるためインデックスを作成する必要がない
);

/**
 * 認証アカウントのリレーション。
 */
export const userAuthAccountRelations = relations(
  userAuthAccounts,
  ({ one }) => ({
    user: one(users, {
      fields: [userAuthAccounts.userId],
      references: [users.id],
    }),
  }),
);

/**
 * 認証セッション。
 */
export const userAuthSessions = sqliteTable(
  "userAuthSessions",
  {
    expiresAt: integer({ mode: "timestamp" }).notNull(),
    token: text().notNull().unique(),
    ipAddress: text(),
    userAgent: text(),
    userId: text()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    ...commonSchema,
  },
  (table) => [
    // トークンでのルックアップを高速化するためのインデックス
    index("userAuthSessionTokenIdx").on(table.token),
    // 有効期限切れのレコードを効率的に検索するためのインデックス
    index("userAuthSessionExpiresAtIdx").on(table.expiresAt),
  ],
);

/**
 * 認証セッションのリレーション。
 */
export const userAuthSessionRelations = relations(
  userAuthSessions,
  ({ one }) => ({
    user: one(users, {
      fields: [userAuthSessions.userId],
      references: [users.id],
    }),
  }),
);

/**
 * 認証トークン。
 */
export const userAuthVerifications = sqliteTable(
  "userAuthVerifications",
  {
    identifier: text().notNull(),
    value: text().notNull(),
    expiresAt: integer({ mode: "timestamp" }).notNull(),
    ...commonSchema,
  },
  (table) => [
    // 識別子でのルックアップを高速化するためのインデックス
    index("userAuthVerificationsIdentifierIdx").on(table.identifier),
    // 有効期限切れのレコードを効率的に検索するためのインデックス
    index("userAuthVerificationsExpiresAtIdx").on(table.expiresAt),
  ],
);

//// 以上 better-auth のテーブル定義 ////
//// 以下 next-auth (廃止) のテーブル定義 ////

/**
 * @see {@link https://authjs.dev/getting-started/adapters/drizzle | next-auth のテーブル定義}
 * @see {@link https://www.better-auth.com/docs/guides/next-auth-migration-guide | next-auth の移行ガイド}
 */

/**
 * 利用者の認証アカウント。(廃止)
 *
 * @deprecated userAuthAccounts を使用してください。
 */
export const accounts = sqliteTable(
  "Accounts",
  {
    userId: text("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("providerAccountId").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
    ...commonSchemaWithoutId,
  },
  (account) => [
    /** プロバイダーとプロバイダーアカウントIDの複合主キー */
    primaryKey({ columns: [account.provider, account.providerAccountId] }),
    /** ユーザーIDから検索するためのインデックス */
    index("accountUserIdIdx").on(account.userId),
  ],
);

/**
 * 認証アカウントのリレーション。(廃止)
 *
 * @deprecated userAuthAccountRelations を使用してください。
 */
export const accountRelations = relations(accounts, ({ one }) => ({
  user: one(users, {
    fields: [accounts.userId],
    references: [users.id],
  }),
}));

/**
 * 認証セッション。(廃止)
 *
 * @deprecated userAuthSessions を使用してください。
 */
export const sessions = sqliteTable(
  "Sessions",
  {
    sessionToken: text("sessionToken").primaryKey(),
    userId: text("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expires: integer("expires", { mode: "timestamp_ms" }).notNull(),
    ...commonSchemaWithoutId,
  },
  (table) => [
    /** ユーザーIDから検索するためのインデックス */
    index("sessionUserIdIdx").on(table.userId),
  ],
);

/**
 * 認証セッションのリレーション。(廃止)
 *
 * @deprecated userAuthSessionRelations を使用してください。
 */
export const sessionRelations = relations(sessions, ({ one }) => ({
  /** ユーザー */
  user: one(users, {
    fields: [sessions.userId],
    references: [users.id],
  }),
}));

/**
 * 認証トークン。
 *
 * @deprecated userAuthVerifications を利用してください。
 */
export const verificationTokens = sqliteTable(
  "VerificationTokens",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: integer("expires", { mode: "timestamp_ms" }).notNull(),
    ...commonSchemaWithoutId,
  },
  (verificationToken) => [
    /** 識別子とトークンの複合主キー */
    primaryKey({
      columns: [verificationToken.identifier, verificationToken.token],
    }),
  ],
);

//// 以上 next-auth (廃止) のテーブル定義 ////

/**
 * 銀行口座
 */
export const bankAccounts = sqliteTable("BankAccounts", {
  /** 銀行コード */
  bankCode: text().notNull(),
  /** 支店コード */
  branchCode: text().notNull(),
  /** 預金種別 */
  accountType: text({
    enum: BankAccountTypeOptions,
  }).notNull(),
  /** 口座番号 */
  accountNumber: text().notNull(),
  /** 受取人名（半角カナ） */
  accountName: text().notNull(),
  /** 共通スキーマ */
  ...commonSchema,
});

/**
 * 銀行口座のリレーション
 */
export const bankAccountRelations = relations(bankAccounts, ({ many }) => ({
  /** 店舗 */
  merchants: many(merchants),
}));

/**
 * APIリクエストのログ
 */
export const apiLogs = sqliteTable("APILog", {
  /** リクエストの種類 */
  type: text({
    enum: ApiLogTypeOptions,
  }).notNull(),
  /** リクエストパス */
  path: text().notNull(),
  /** リクエストメソッド */
  method: text().notNull(),
  /** リクエストボディ */
  request: text(),
  /** レスポンスステータス */
  status: integer().notNull(),
  /** ステータステキスト */
  statusText: text().notNull(),
  /** レスポンスボディ */
  response: text(),
  /** リクエスト先で採番される番号。valuecardの場合はdealNo. */
  tranNo: text(),
  /** リクエスト先で採番される番号。valuecardの場合はseqNo. */
  tranNo2: text(),
  /** 共通スキーマ */
  ...commonSchema,
});
