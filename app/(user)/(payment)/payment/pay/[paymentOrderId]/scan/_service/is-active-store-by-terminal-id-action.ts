"use server";

import { checkUserWithAccount } from "@/app/(user)/_service/provider/check-user-with-account.ts";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { getStoreByTerminalId } from "./get-store-by-terminal-id";

const actionName = "isActiveStoreByTerminalIdAction";

/**
 * 店舗端末IDから店舗情報を取得するアクション。
 */
export async function isActiveStoreByTerminalIdAction(terminalId: string) {
  try {
    await checkUserWithAccount();

    logServerAction({
      actionName,
      params: { terminalId },
    });

    const store = await getStoreByTerminalId(terminalId).catch(() => null);
    const result = !!store;

    // 正常終了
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
