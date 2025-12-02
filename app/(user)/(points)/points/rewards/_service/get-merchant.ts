import { db } from "@/db";
import { merchants } from "@/db/schema/merchant";
import { eq } from "drizzle-orm";

/**
 * [概要]
 * 加盟店情報を取得
 */
export async function getMerchant(merchantId: string) {
  // 加盟店情報を取得
  const [merchant] = await db
    .select({
      id: merchants.id,
      name: merchants.name,
    })
    .from(merchants)
    .where(eq(merchants.id, merchantId))
    .limit(1);

  return merchant;
}
