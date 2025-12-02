import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db, oauthApplications } from "@/db";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";

/**
 * 指定されたIDのミニアプリを取得する。
 */
export async function getMiniApp(props: { miniAppId: string }) {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（スーパーユーザーのみ）
  checkUserAccess("super", {
    user,
  });

  const result = await db
    .select({
      id: oauthApplications.id,
      clientId: oauthApplications.clientId,
      clientSecret: oauthApplications.clientSecret,
      name: oauthApplications.name,
      redirectURLs: oauthApplications.redirectURLs,
      type: oauthApplications.type,
      disabled: oauthApplications.disabled,
      metadata: oauthApplications.metadata,
      createdAt: oauthApplications.createdAt,
    })
    .from(oauthApplications)
    .where(eq(oauthApplications.id, props.miniAppId))
    .limit(1)
    .get();

  if (!result) {
    notFound();
  }

  return {
    ...result,
    redirectURLs: result.redirectURLs
      .split(",")
      .map((url) => url.trim())
      .join("\n"),
    createdAt: result.createdAt.toISOString(),
  };
}

/**
 * 戻り値の型。
 */
export type GetMiniAppReturnType = Awaited<ReturnType<typeof getMiniApp>>;
