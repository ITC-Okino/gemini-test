"use server";

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { tokenization } from "@/core/lib/coupon-system/services/merchant/tokenization";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { parse } from "valibot";
import { IssueTokenModel, type IssueTokenModelType } from "./models";

const actionName = "issueTokenAction";

export async function issueTokenAction(
  props: IssueTokenModelType,
): Promise<
  | { ok: true; data: Awaited<ReturnType<typeof tokenization>> }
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

    const parsed = parse(IssueTokenModel, props);
    const token = await tokenization({
      type: "valuegateway-token",
      cardNo: parsed.cardNo,
    });

    logServerActionSuccess({
      actionName,
      user,
      data: { token },
    });

    return {
      ok: true,
      data: token,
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
