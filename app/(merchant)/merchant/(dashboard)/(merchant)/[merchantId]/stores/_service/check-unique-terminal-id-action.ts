"use server";

import { db, merchantStores, merchants } from "@/db";
import { and, eq, not } from "drizzle-orm";

export async function checkUniqueTerminalIdAction(
  merchantId: string,
  terminalId: string,
  excludeId?: string,
) {
  try {
    const merchant = await db
      .select()
      .from(merchants)
      .where(eq(merchants.id, merchantId))
      .get();

    if (!merchant) {
      throw new MerchantNotFoundError();
    }

    // 指定された端末IDが既に存在するかどうかをチェック
    const existingStore = await db
      .select({
        id: merchantStores.id,
      })
      .from(merchantStores)
      .where(
        and(
          eq(merchantStores.terminalId, terminalId),
          eq(merchantStores.merchantId, merchantId),
          excludeId ? not(eq(merchantStores.id, excludeId)) : undefined,
        ),
      )
      .get();

    return !existingStore;
  } catch (error) {
    if (error instanceof MerchantNotFoundError) {
      throw error;
    }

    throw new Error("想定外のエラーが発生しました。");
  }
}

class MerchantNotFoundError extends Error {
  constructor() {
    super("指定された加盟店が存在しません。");
  }
}
