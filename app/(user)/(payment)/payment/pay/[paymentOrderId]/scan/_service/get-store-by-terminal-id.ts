import { checkUserWithAccount } from "@/app/(user)/_service/provider/check-user-with-account.ts";
import { db, merchantStores } from "@/db";
import { and, eq } from "drizzle-orm";

/**
 * 店舗端末IDから店舗情報を取得する。
 */
export async function getStoreByTerminalId(terminalId: string) {
  await checkUserWithAccount();

  const merchantStore = await db
    .select({
      id: merchantStores.id,
      name: merchantStores.name,
      genre: merchantStores.genre,
    })
    .from(merchantStores)
    .where(
      and(
        eq(merchantStores.terminalId, terminalId),
        eq(merchantStores.status, "ACTIVE"),
        eq(merchantStores.published, true),
      ),
    )
    .limit(1)
    .get();

  if (!merchantStore) {
    throw new Error("店舗が見つかりませんでした");
  }

  return merchantStore;
}
