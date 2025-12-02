import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db, oauthApplications } from "@/db";
import { desc } from "drizzle-orm";

/**
 * ミニアプリ（OAuthアプリケーション）一覧を取得する。
 *
 * @returns ミニアプリ一覧
 */
export type MiniAppListItem = {
  id: string;
  clientId: string;
  name: string;
  redirectURLs: string[];
  type: string;
  disabled: boolean;
  createdAt: string;
};

export async function listMiniApps(): Promise<MiniAppListItem[]> {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（スーパーユーザーのみ）
  checkUserAccess("super", {
    user,
  });

  const rows = await db
    .select({
      id: oauthApplications.id,
      clientId: oauthApplications.clientId,
      name: oauthApplications.name,
      redirectURLs: oauthApplications.redirectURLs,
      type: oauthApplications.type,
      disabled: oauthApplications.disabled,
      createdAt: oauthApplications.createdAt,
    })
    .from(oauthApplications)
    .orderBy(desc(oauthApplications.createdAt))
    .all();

  return rows.map((row) => ({
    id: row.id,
    clientId: row.clientId,
    name: row.name,
    redirectURLs: row.redirectURLs.split(",").map((url) => url.trim()),
    type: row.type,
    disabled: row.disabled,
    createdAt:
      row.createdAt instanceof Date
        ? row.createdAt.toISOString()
        : new Date(row.createdAt as unknown as string).toISOString(),
  }));
}

/**
 * ミニアプリ一覧の型定義。
 */
export type ListMiniAppsResponse = Awaited<ReturnType<typeof listMiniApps>>;
