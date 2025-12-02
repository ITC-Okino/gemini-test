"use server";

import { checkUserWithAccount } from "@/app/(user)/_service/provider/check-user-with-account.ts";
import { createPaymentOrder } from "@/core/lib/coupon-system/payment/order";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";

const actionName = "createPaymentOrderAction";

// 戻り値の型
type CreatePaymentOrderReturnType = {
  id: string;
};

/**
 * PaymentOrderを作成する。
 */
export async function createPaymentOrderAction(): Promise<
  | { ok: true; data: CreatePaymentOrderReturnType }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
    const user = await checkUserWithAccount();

    logServerAction({
      actionName,
      user,
    });

    const paymentOrder = await createPaymentOrder({
      userAccountId: user.userAccount.id,
    });

    logServerActionSuccess({
      actionName,
      user,
      data: paymentOrder,
    });

    return { ok: true, data: paymentOrder };
  } catch (e) {
    if (e instanceof Error) {
      logServerActionError({
        actionName,
        error: e,
      });
      return {
        ok: false,
        cause: {
          title: "想定外のエラーが発生しました",
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }
    throw e;
  }
}
