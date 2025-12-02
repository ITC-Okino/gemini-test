import { db, oauthApplications } from "@/db";
import { eq } from "drizzle-orm";

/**
 * [概要]
 * クライアントIDからOAuthアプリケーションの無効化状態を取得する。
 *
 * @param clientId - クライアントID
 * @returns OAuthアプリケーションの無効化状態。存在しない場合はnullを返す。
 */
export async function getOAuthApplication(clientId: string) {
  const oauthApp = await db
    .select({ disabled: oauthApplications.disabled })
    .from(oauthApplications)
    .where(eq(oauthApplications.clientId, clientId))
    .limit(1)
    .get();

  return oauthApp ? oauthApp : null;
}

/**
 * 戻り値の型。
 */
export type GetOAuthApplicationReturnType = Awaited<
  ReturnType<typeof getOAuthApplication>
>;
