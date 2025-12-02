"use server";

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { getCardBalance } from "@/core/lib/coupon-system/services/card";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { parse } from "valibot";
import { GetBalanceModel, type GetBalanceModelType } from "./models";

const actionName = "getBalanceAction";

/**
 * [概要]
 * バリューカードの残高を取得して返す
 */
export async function getBalanceAction(props: GetBalanceModelType): Promise<
  | { ok: true; data: Awaited<ReturnType<typeof getCardBalance>> }
  | {
      ok: false;
      cause: ErrorResponseBody;
    }
> {
  try {
    const user = await checkCurrentUser();

    // ユーザーの権限をチェック（スーパーユーザーのみ）
    checkUserAccess("super", { user });

    logServerAction({
      actionName,
      params: props,
      user,
    });

    const parsed = parse(GetBalanceModel, props);
    const balance = await getCardBalance({
      type: "valuecard",
      cardNo: parsed.cardNo,
      pinCode: parsed.pinCode,
    });

    // 正常終了
    logServerActionSuccess({
      actionName,
      user,
      data: {
        balance,
      },
    });
    return {
      ok: true,
      data: balance,
    };
  } catch (e) {
    // 想定外のエラーが発生したとき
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
