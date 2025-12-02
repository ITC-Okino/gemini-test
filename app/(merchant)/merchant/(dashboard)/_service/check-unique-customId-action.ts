"use server";

import { errorMessages } from "@/core/lib/exceptions/error-message";
import { logServerActionError } from "@/core/lib/logger/log-server-action";
import { db, merchants } from "@/db";
import { eq } from "drizzle-orm";

export async function checkUniqueCustomIdAction(customId: string) {
  try {
    const existingMerchant = await getMerchantByCustomId(customId);

    // 既存の加盟店が存在しない場合はtrue
    return !existingMerchant;
  } catch (e) {
    // 想定外のエラーが発生したとき
    if (e instanceof Error) {
      logServerActionError({
        actionName: "checkUniqueCustomIdAction",
        error: e,
      });
    }
    throw new Error(errorMessages.UnexpectedError);
  }
}

/**
 * 加盟店のカスタムIDから加盟店のデータを取得する
 * @param customId 加盟店のカスタムID
 * @returns 加盟店のカスタムIDが存在する場合は加盟店のデータ、存在しない場合はnull
 */
async function getMerchantByCustomId(customId: string) {
  const result = await db
    .select({
      id: merchants.id,
    })
    .from(merchants)
    .where(eq(merchants.customId, customId))
    .get();

  if (!result) return null;

  return result;
}
