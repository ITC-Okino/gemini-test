import { db, oauthApplications } from "@/db";
import { eq } from "drizzle-orm";

/**
 * client_id からアプリケーション名（client_name）を取得する。
 * 見つからない場合は undefined を返す。
 */
export async function getClientNameByClientId(
  clientId: string,
): Promise<string | undefined> {
  if (!clientId) return undefined;
  const row = await db
    .select({ name: oauthApplications.name })
    .from(oauthApplications)
    .where(eq(oauthApplications.clientId, clientId))
    .limit(1)
    .get();
  return row?.name ?? undefined;
}
