"use server";

import { getUserByEmail } from "@/app/_service/user/get-user-by-email";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import { logServerActionError } from "@/core/lib/logger/log-server-action";

export async function checkUniqueEmailAction(email: string) {
  try {
    const existingUser = await getUserByEmail(email);

    if (!existingUser) return true;

    // ProviderMember、MerchantMember、MerchantStoreMemberのいずれかが存在する場合はfalse
    return !(
      existingUser.providerMember ||
      existingUser.merchantMember ||
      existingUser.merchantStoreMembers.length > 0
    );
  } catch (e) {
    // 想定外のエラーが発生したとき
    if (e instanceof Error) {
      logServerActionError({
        actionName: "checkUniqueEmailAction",
        error: e,
      });
    }
    throw new Error(errorMessages.UnexpectedError);
  }
}
