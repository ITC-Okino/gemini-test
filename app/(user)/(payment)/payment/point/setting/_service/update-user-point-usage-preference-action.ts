"use server";

import { checkUserWithAccount } from "@/app/(user)/_service/provider/check-user-with-account.ts";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { type PointUsagePreference, db, userAccounts } from "@/db";
import { eq } from "drizzle-orm";

const actionName = "updateUserPointUsagePreferenceAction";

/**
 * ポイント使用設定を更新する
 */
export async function updateUserPointUsagePreference(
  preference: PointUsagePreference,
): Promise<
  | { ok: true; data: { pointUsagePreference: PointUsagePreference } }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
    const user = await checkUserWithAccount();

    logServerAction({
      actionName,
      params: { preference },
      user,
    });

    const data = await db
      .update(userAccounts)
      .set({ pointUsagePreference: preference })
      .where(eq(userAccounts.id, user.userAccount.id))
      .returning({ pointUsagePreference: userAccounts.pointUsagePreference })
      .get();

    logServerActionSuccess({
      actionName,
      user,
      data,
    });

    return { ok: true, data };
  } catch (e) {
    if (e instanceof Error) {
      logServerActionError({
        actionName,
        error: e,
      });
      return {
        ok: false,
        cause: {
          title: e.message || "想定外のエラーが発生しました",
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }
    throw e;
  }
}
