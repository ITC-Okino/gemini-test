"use server";

import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { getUserAccountCardWithBalance } from "./get-user-account-card-with-balance";

const actionName = "getUserAccountCardWithBalanceAction";

/**
 * カード情報と残高を取得する。
 */
export async function getUserAccountCardWithBalanceAction() {
  try {
    logServerAction({
      actionName,
    });

    const result = await getUserAccountCardWithBalance().catch(() => null);

    logServerActionSuccess({
      actionName,
      data: { result },
    });

    return {
      ok: true as const,
      data: result,
    };
  } catch (e) {
    // 想定外のエラーが発生したとき
    if (e instanceof Error) {
      logServerActionError({
        actionName,
        error: e,
      });
      return {
        ok: false as const,
        cause: {
          title: errorMessages.UnexpectedError,
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }
    throw e;
  }
}

/**
 * カード情報と残高の取得結果。
 */
export type UserAccountCardWithBalanceActionResult = Awaited<
  ReturnType<typeof getUserAccountCardWithBalanceAction>
>;
