import { db, userAuthAccounts } from "@/db";
import { and, desc, eq, gte, isNull, or } from "drizzle-orm";
import { DateTime } from "../../date";

/**
 * OAuth プロバイダーから userinfo を取得するためのオプション。
 */
export interface fetchOAuthUserinfoOptions {
  /** ユーザーID */
  userId: string;

  /** プロバイダーID */
  providerId: string;

  /** Discovery URL */
  discoveryUrl: string;
}

/**
 * OAuth プロバイダーから userinfo を取得する汎用関数。
 *
 * @param   options OAuth userinfo 取得オプション
 * @returns         userinfo のレスポンス
 */
export async function fetchOAuthUserinfo<T = unknown>(
  options: fetchOAuthUserinfoOptions,
): Promise<T> {
  const { userId, providerId, discoveryUrl } = options;

  // ユーザーの認証アカウントを取得（有効期限が切れていないもの）
  const userAuthAccount = await db
    .select({
      accessToken: userAuthAccounts.accessToken,
      accessTokenExpiresAt: userAuthAccounts.accessTokenExpiresAt,
    })
    .from(userAuthAccounts)
    .where(
      and(
        eq(userAuthAccounts.userId, userId),
        eq(userAuthAccounts.providerId, providerId),
        or(
          isNull(userAuthAccounts.accessTokenExpiresAt),
          gte(userAuthAccounts.accessTokenExpiresAt, DateTime.now().toJSDate()),
        ),
      ),
    )
    .orderBy(desc(userAuthAccounts.createdAt))
    .limit(1)
    .get();

  // アクセストークンの存在をチェック
  if (!userAuthAccount?.accessToken) {
    throw new Error(
      `${providerId} 認証アカウントまたは有効なアクセストークンが見つかりません`,
    );
  }

  // Discovery document からuserinfoエンドポイントを取得
  const discoveryResponse = await fetch(discoveryUrl);

  if (!discoveryResponse.ok) {
    throw new Error(`Discovery document の取得に失敗しました: ${providerId}`);
  }

  const discoveryDoc = await discoveryResponse.json();
  const userinfoEndpoint = discoveryDoc.userinfo_endpoint;

  if (!userinfoEndpoint) {
    throw new Error(
      `Discovery document から userinfo_endpoint が見つかりません: ${providerId}`,
    );
  }

  // アクセストークンを使ってユーザー情報を取得
  const userinfoResponse = await fetch(userinfoEndpoint, {
    headers: {
      Authorization: `Bearer ${userAuthAccount.accessToken}`,
    },
  });

  if (!userinfoResponse.ok) {
    throw new Error(`ユーザー情報の取得に失敗しました: ${providerId}`);
  }

  const userInfo = (await userinfoResponse.json()) as T;
  return userInfo;
}
