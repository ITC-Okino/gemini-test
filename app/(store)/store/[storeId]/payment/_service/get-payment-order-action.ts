"use server";

import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { checkStoreUserAccess } from "../../../(auth)/_services/get-store-user-access";
import { getPaymentOrder } from "./get-payment-order";

const actionName = "getPaymentOrderAction";

/**
 * 決済情報を取得するアクション。
 */
export async function getPaymentOrderAction(props: {
  storeId: string;
  cardToken: string;
}) {
  try {
    const user = await checkStoreUserAccess(props.storeId, {
      checkPublished: true,
    });

    logServerAction({
      actionName,
      params: props,
      user,
    });

    const result = await getPaymentOrder(props);

    // 正常終了
    logServerActionSuccess({
      actionName,
      user,
      data: result,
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
