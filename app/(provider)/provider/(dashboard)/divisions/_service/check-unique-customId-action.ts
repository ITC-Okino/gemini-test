"use server";

import { errorMessages } from "@/core/lib/exceptions/error-message";
import { logServerActionError } from "@/core/lib/logger/log-server-action";
import { db, providerDivisions } from "@/db";
import { eq } from "drizzle-orm";

export async function checkUniqueCustomIdAction(customId: string) {
  try {
    const existingProviderDivision =
      await getProviderDivisionByCustomId(customId);

    // 既存の部門が存在しない場合はtrue
    return !existingProviderDivision;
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
 * 部門のカスタムIDから部門のデータを取得する
 * @param customId 部門のカスタムID
 * @returns 部門のカスタムIDが存在する場合は部門のデータ、存在しない場合はnull
 */
async function getProviderDivisionByCustomId(customId: string) {
  const result = await db
    .select({
      id: providerDivisions.id,
    })
    .from(providerDivisions)
    .where(eq(providerDivisions.customId, customId))
    .get();

  if (!result) return null;

  return result;
}
