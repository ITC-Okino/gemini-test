import { db, merchants } from "@/db";
import { eq } from "drizzle-orm";
import { checkStoreUserAccess } from "../../../(auth)/_services/get-store-user-access";

/**
 * 加盟店を取得する。
 */
export async function getMerchantByStoreId(storeId: string) {
  const user = await checkStoreUserAccess(storeId);

  const merchant = await db
    .select({
      id: merchants.id,
      name: merchants.name,
    })
    .from(merchants)
    .where(eq(merchants.id, user.store.merchantId))
    .limit(1)
    .get();

  if (!merchant) {
    throw new Error("加盟店が見つかりません。");
  }

  return merchant;
}
