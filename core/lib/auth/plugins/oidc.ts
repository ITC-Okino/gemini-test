import { db, userAccounts } from "@/db";
import { oidcProvider } from "better-auth/plugins";
import { eq } from "drizzle-orm";

/**
 * @see {@link https://www.better-auth.com/docs/plugins/oidc-provider}
 */
export const oidcPlugin = oidcProvider({
  allowDynamicClientRegistration: true,
  loginPage: "/login",
  consentPage: "/oauth/consent",
  scopes: ["openid", "profile", "email"],
  metadata: {
    issuer: process.env.AUTH_OIDC_ISSUER,
  },
  getAdditionalUserInfoClaim: async (user, scopes) => {
    const claims: Record<string, unknown> = {};

    // profile スコープが含まれている場合のみ、ユーザーアカウント情報を取得
    if (scopes?.includes("profile")) {
      const userAccount = await db
        .select({
          id: userAccounts.id,
          name: userAccounts.name,
          kana: userAccounts.kana,
          zip: userAccounts.zip,
          prefecture: userAccounts.prefecture,
          city: userAccounts.city,
          address1: userAccounts.address1,
          tel: userAccounts.tel,
          dateOfBirth: userAccounts.dateOfBirth,
          gender: userAccounts.gender,
          status: userAccounts.status,
        })
        .from(userAccounts)
        .where(eq(userAccounts.userId, user.id))
        .get();

      if (userAccount) {
        if (userAccount.name) {
          claims.name = userAccount.name;
        }
        if (user.image) {
          claims.picture = user.image;
        }
        claims.account = userAccount;
      }
    }

    return claims;
  },
});
