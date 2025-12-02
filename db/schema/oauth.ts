import { relations } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { users } from "./common";
import { commonSchema } from "./core/schema";

/**
 * OAuth アプリケーション（ミニアプリ）テーブル。
 */
export const oauthApplications = sqliteTable("OAuthApplication", {
  /** クライアントID */
  clientId: text().notNull().unique(),
  /** クライアントシークレット */
  clientSecret: text().notNull(),
  /** クライアント名（ミニアプリ名） */
  name: text().notNull(),
  /** リダイレクトURL（カンマ区切り） */
  redirectURLs: text().notNull(),
  /** メタデータ（JSON形式） */
  metadata: text(),
  /** クライアントタイプ */
  type: text().notNull(),
  /** 無効化フラグ */
  disabled: integer({ mode: "boolean" }).notNull().default(false),
  /**ユーザーID */
  userId: text().references(() => users.id),
  /** 共通スキーマ */
  ...commonSchema,
});

/**
 * OAuth アプリケーションとユーザーのリレーション。
 */
export const oauthApplicationRelations = relations(
  oauthApplications,
  ({ one }) => ({
    /** 登録者 */
    user: one(users, {
      fields: [oauthApplications.userId],
      references: [users.id],
    }),
  }),
);

/**
 * OAuth アクセストークンテーブル。
 */
export const oauthAccessTokens = sqliteTable("OAuthAccessToken", {
  /** アクセストークン */
  accessToken: text().notNull().unique(),
  /** リフレッシュトークン */
  refreshToken: text(),
  /** アクセストークンの有効期限 */
  accessTokenExpiresAt: integer({
    mode: "timestamp_ms",
  }).notNull(),
  /** リフレッシュトークンの有効期限 */
  refreshTokenExpiresAt: integer({
    mode: "timestamp_ms",
  }),
  /** クライアントID */
  clientId: text()
    .notNull()
    .references(() => oauthApplications.clientId),
  /** ユーザーID */
  userId: text()
    .notNull()
    .references(() => users.id),
  /** スコープ（スペース区切り） */
  scopes: text().notNull(),
  /** 共通スキーマ */
  ...commonSchema,
});

/**
 * OAuth アクセストークンのリレーション。
 */
export const oauthAccessTokenRelations = relations(
  oauthAccessTokens,
  ({ one }) => ({
    /** OAuth アプリケーション */
    application: one(oauthApplications, {
      fields: [oauthAccessTokens.clientId],
      references: [oauthApplications.clientId],
    }),
    /** ユーザー */
    user: one(users, {
      fields: [oauthAccessTokens.userId],
      references: [users.id],
    }),
  }),
);

/**
 * OAuth 同意情報テーブル。
 */
export const oauthConsents = sqliteTable("OAuthConsent", {
  /** ユーザーID */
  userId: text()
    .notNull()
    .references(() => users.id),
  /** クライアントID */
  clientId: text()
    .notNull()
    .references(() => oauthApplications.clientId),
  /** スコープ（スペース区切り） */
  scopes: text().notNull(),
  /** 同意フラグ */
  consentGiven: integer({ mode: "boolean" }).notNull().default(false),
  /** 共通スキーマ */
  ...commonSchema,
});

/**
 * OAuth 同意情報のリレーション。
 */
export const oauthConsentRelations = relations(oauthConsents, ({ one }) => ({
  /** ユーザー */
  user: one(users, {
    fields: [oauthConsents.userId],
    references: [users.id],
  }),
  /** OAuth アプリケーション */
  application: one(oauthApplications, {
    fields: [oauthConsents.clientId],
    references: [oauthApplications.clientId],
  }),
}));
