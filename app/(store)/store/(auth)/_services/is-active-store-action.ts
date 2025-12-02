"use server";

import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import {
  type StoreUserAccessOptions,
  getStoreUserAccess,
} from "./get-store-user-access";

const actionName = "isActiveStoreAction";

/**
 * 店舗が有効かどうかをチェックするアクション
 */
export async function isActiveStoreAction(
  storeId: string,
  options: StoreUserAccessOptions = {},
) {
  try {
    const user = await getStoreUserAccess(storeId, options);

    logServerAction({
      actionName,
      params: { storeId, options },
      user: user || {},
    });

    const result = !!user;

    // 正常終了
    logServerActionSuccess({
      actionName,
      user: user || {},
      data: { result },
    });

    return {
      ok: true as const,
      data: result,
    } as const;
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
      } as const;
    }
    throw e;
  }
}
