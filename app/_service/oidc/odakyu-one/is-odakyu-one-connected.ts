import { genericOAuthOdakyuOneProviderId } from "@/core/lib/auth/plugins/generic-oauth-client";
import { db, userAuthAccounts } from "@/db";
import { and, eq } from "drizzle-orm";
/**
 * 小田急ONE ID 連携済みかどうかを判定する
 */
export async function isOdakyuOneConnected({
  user,
}: {
  user: { id: string };
}) {
  // 小田急ONE ID 連携済みかどうかを判定する
  const account = await db
    .select({ id: userAuthAccounts.id })
    .from(userAuthAccounts)
    .where(
      and(
        eq(userAuthAccounts.userId, user.id),
        eq(userAuthAccounts.providerId, genericOAuthOdakyuOneProviderId),
      ),
    )
    .limit(1)
    .get();

  return !!account;
}
