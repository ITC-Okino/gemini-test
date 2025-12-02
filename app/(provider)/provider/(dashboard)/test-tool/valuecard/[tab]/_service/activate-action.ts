"use server";

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import {
  type ActivateCardResponse,
  activateCard,
} from "@/core/lib/coupon-system/services/card/activate";
import { paymentConnection } from "@/core/lib/coupon-system/services/utils/connection";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { parse } from "valibot";
import { ActivateModel, type ActivateModelType } from "./models";

const actionName = "activateAction";

/**
 * [概要]
 * バリューカードのActivateを実行して返す
 */
export async function activateAction(props: ActivateModelType): Promise<
  | {
      ok: true;
      data: ActivateCardResponse;
    }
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

    // バリューカードをActivate
    const parsed = parse(ActivateModel, props);
    const response = await activateCard({
      type: "valuecard",
      methodType: null,
      cardNo: parsed.cardNo,
      pinCode: parsed.pinCode,
      providerTerminalId: paymentConnection.providerTerminalId,
    });

    // エラー処理
    if (!response.isSuccess) {
      throw new Error("カードのアクティベートに失敗しました。");
    }

    // 正常終了
    logServerActionSuccess({
      actionName,
      user,
      data: { response },
    });

    return {
      ok: true,
      data: response,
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
