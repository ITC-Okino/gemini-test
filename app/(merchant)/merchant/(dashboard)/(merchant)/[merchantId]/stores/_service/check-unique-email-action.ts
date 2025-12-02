"use server";

import { getUserByEmail } from "@/app/_service/user/get-user-by-email";
import { logServerActionError } from "@/core/lib/logger/log-server-action";
import { db, merchants } from "@/db";
import { eq } from "drizzle-orm";

export async function checkUniqueEmailAction(
  merchantId: string,
  email: string,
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

    const existingUser = await getUserByEmail(email);

    if (!existingUser) return true;

    // ProviderMemberが存在する場合はfalse
    if (existingUser.providerMember) return false;
    // 同一加盟店のMerchantMemberが存在する場合はtrue
    if (
      existingUser.merchantMember &&
      existingUser.merchantMember.merchantId === merchantId
    ) {
      return true;
    }

    // 他の加盟店のMerchantMemberが存在する場合はfalse
    if (
      existingUser.merchantMember &&
      existingUser.merchantMember.merchantId !== merchantId
    ) {
      return false;
    }

    // 他の加盟店のMerchantStoreMemberが存在する場合はfalse
    if (
      existingUser.merchantStoreMembers.some(
        (member) => member.merchantStore.merchantId !== merchantId,
      )
    ) {
      return false;
    }

    return true;
  } catch (error) {
    if (error instanceof MerchantNotFoundError) {
      throw error;
    }

    // 想定外のエラーが発生したとき
    if (error instanceof Error) {
      logServerActionError({
        actionName: "checkUniqueEmailAction",
        error: error,
      });
    }
    throw new Error("想定外のエラーが発生しました。");
  }
}

class MerchantNotFoundError extends Error {
  constructor() {
    super("指定された加盟店が存在しません。");
  }
}
