"use server";

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { getMerchantBalance } from "@/core/lib/coupon-system/services/merchant";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { parse } from "valibot";
import {
  GetBalanceByTokenModel,
  type GetBalanceByTokenModelType,
} from "./models";

const actionName = "getBalanceByTokenAction";

export async function getBalanceByTokenAction(
  props: GetBalanceByTokenModelType,
): Promise<
  | { ok: true; data: Awaited<ReturnType<typeof getMerchantBalance>> }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
    const user = await checkCurrentUser();
    checkUserAccess("super", { user });

    logServerAction({
      actionName,
      params: props,
      user,
    });

    const parsed = parse(GetBalanceByTokenModel, props);
    const balance = await getMerchantBalance({
      type: "valuegateway",
      cardToken: parsed.token,
    });

    logServerActionSuccess({
      actionName,
      user,
      data: { balance },
    });

    return {
      ok: true,
      data: balance,
    };
  } catch (e) {
    if (e instanceof Error) {
      logServerActionError({
        actionName,
        error: e,
      });
      return {
        ok: false,
        cause: {
          title: errorMessages.UnexpectedError,
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }
    throw e;
  }
}
