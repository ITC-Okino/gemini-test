import { isOdakyuOneAuthEnabled } from "@/core/lib/utils/process";
import { genericOAuth } from "better-auth/plugins";
import { fetchOAuthUserinfo } from "../oauth/userinfo";
import { genericOAuthOdakyuOneProviderId } from "./generic-oauth-client";

/**
 * 小田急ONE 認証のための genericOAuth プラグイン。
 */
export const genericOAuthOdakyuOnePlugin = isOdakyuOneAuthEnabled
  ? genericOAuth({
      config: [
        {
          providerId: genericOAuthOdakyuOneProviderId,
          clientId: process.env.ODAKYU_ONE_AUTH_ID as string,
          clientSecret: process.env.ODAKYU_ONE_AUTH_SECRET as string,
          discoveryUrl: `${process.env.ODAKYU_ONE_AUTH_ISSUER}/.well-known/openid-configuration`,
          scopes: ["openid", "email", "terms", "confirmation"],
          authorizationUrlParams: {
            audience: "https://komapo.one-odakyu.com",
          },
          mapProfileToUser: (profile: Record<string, unknown>) => {
            const users = profile["https://one-odakyu.com/users"] as
              | { first_name?: string; last_name?: string }
              | undefined;

            const name = users
              ? `${users.last_name ?? ""} ${users.first_name ?? ""}`.trim()
              : (profile.name as string) || "anonymous";

            return {
              ...profile,
              name,
            };
          },
        },
      ],
    })
  : null;

/**
 * 小田急ONE ユーザー情報の型。
 */
export interface OdakyuOneUserInfo {
  sub: string;
  nickname: string;
  name: string;
  picture: string;
  updated_at: string;
  email: string;
  email_verified: boolean;
  "https://one-odakyu.com/roles": string[];
  "https://one-odakyu.com/isSignupCompleted": boolean;
  "https://one-odakyu.com/users": {
    birth_day: string;
    birth_month: string;
    birth_year: string;
    building: string;
    city: string;
    first_name: string;
    gender_typ: string;
    hira_first_name: string;
    hira_last_name: string;
    last_name: string;
    mail_address: string;
    phone1_1: string;
    phone1_2: string;
    phone1_3: string;
    pref: string;
    town: string;
    zipcode1: string;
    zipcode2: string;
  };
  "https://one-odakyu.com/isDummyUser": boolean;
  "https://one-odakyu.com/isOpwebUser": boolean;
}

/**
 * 小田急ONE 認証のためのユーザー情報を取得する。
 */
export async function fetchOAuthOdakyuOneUserinfo(userId: string) {
  return fetchOAuthUserinfo<OdakyuOneUserInfo>({
    userId,
    providerId: genericOAuthOdakyuOneProviderId,
    discoveryUrl: `${process.env.ODAKYU_ONE_AUTH_ISSUER}/.well-known/openid-configuration`,
  });
}

/**
 * genericOAuth プラグインのプロバイダーIDの型。
 */
export type GenericOAuthProviderId = typeof genericOAuthOdakyuOneProviderId;
