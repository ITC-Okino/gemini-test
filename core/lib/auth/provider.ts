import "@/core/lib/server-only";

import {
  db,
  oauthAccessTokens,
  oauthApplications,
  oauthConsents,
  userAuthAccounts,
  userAuthSessions,
  userAuthVerifications,
  users,
} from "@/db";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { headers } from "next/headers";
import { cache } from "react";
import { genericOAuthOdakyuOnePlugin } from "./plugins/generic-oauth";
import { genericOAuthOdakyuOneProviderId } from "./plugins/generic-oauth-client";
import { magicLinkPlugin } from "./plugins/magic-link";
import { oidcPlugin } from "./plugins/oidc";
import { userAccountChangeEmailPlugin } from "./plugins/user-account-change-email";

/**
 * サーバー用認証クライアント。
 */
export const auth = betterAuth({
  // ##############
  // ## Settings ##
  // ##############

  basePath: "/api/auth",
  baseURL: process.env.AUTH_URL,
  secretKey: process.env.AUTH_SECRET,
  trustedOrigins: [process.env.NEXT_PUBLIC_APP_URL],

  // ############
  // ## Models ##
  // ############

  database: drizzleAdapter(db, {
    provider: "sqlite",
    schema: {
      user: users,
      account: userAuthAccounts,
      session: userAuthSessions,
      verification: userAuthVerifications,
      oauthApplication: oauthApplications,
      oauthAccessToken: oauthAccessTokens,
      oauthConsent: oauthConsents,
    },
  }),

  session: {
    // セッションのキャッシュの設定
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60,
    },
  },

  verification: {
    disableCleanup: true,
  },

  account: {
    accountLinking: {
      enabled: true,
      allowDifferentEmails: true,
      trustedProviders: [genericOAuthOdakyuOneProviderId],
    },
  },

  // #############
  // ## Plugins ##
  // #############

  plugins: [
    // magic-link 認証のためのプラグイン
    magicLinkPlugin,

    // OIDC 認証のためのプラグイン
    oidcPlugin,

    // 小田急ONE認証のための genericOAuth プラグイン
    ...(genericOAuthOdakyuOnePlugin ? [genericOAuthOdakyuOnePlugin] : []),

    // ユーザーアカウントのメールアドレスを変更するプラグイン
    userAccountChangeEmailPlugin,
  ],

  // #######################
  // ## Advanced Settings ##
  // #######################

  advanced: {
    database: {
      generateId: false,
    },
  },

  onAPIError: {
    errorURL: "/login",
  },
});

/** @ignore */
async function _getAuth() {
  return auth.api.getSession({
    headers: await headers(),
  });
}

/** @ignore */
const _getAuthWithCache = cache(_getAuth);

/**
 * 認証情報を取得する。
 *
 * @param   options       オプション
 * @param   options.cache リクエストキャッシュを使用するかどうか
 *
 * @returns               認証情報
 */
export function getAuth(options?: { cache?: boolean }) {
  return options?.cache !== false ? _getAuthWithCache() : _getAuth();
}

/**
 * 認証情報の型。
 */
export type Auth = NonNullable<Awaited<ReturnType<typeof getAuth>>>;
