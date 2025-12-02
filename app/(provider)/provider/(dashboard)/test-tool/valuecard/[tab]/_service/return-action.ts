"use server";

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import {
  type ReturnCardResponse,
  returnCard,
} from "@/core/lib/coupon-system/services/card/return";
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
import { ReturnModel, type ReturnModelType } from "./models";

const actionName = "useCancelAction";

/**
 * [概要]
 * バリューカードのポイント返品を実行して返す
 */
export async function returnAction(props: ReturnModelType): Promise<
  | { ok: true; data: ReturnCardResponse }
  | {
      ok: false;
      cause: ErrorResponseBody;
    }
> {
  try {
    // アクセス権限をチェック
    const user = await checkCurrentUser();

    // ユーザーの権限をチェック（スーパーユーザーのみ）
    checkUserAccess("super", { user });

    logServerAction({
      actionName,
      params: props,
      user,
    });

    // パラメーターをパース
    const parsed = parse(ReturnModel, props);

    // バリューカードを返品
    const response = await returnCard({
      type: "valuecard",
      methodType: null,
      cardNo: parsed.cardNo,
      pinCode: parsed.pinCode,
      providerTerminalId: paymentConnection.providerTerminalId,
      volume: parsed.volume,
      volumeType: parsed.type,
      referencePaymentId: parsed.referencePaymentId,
      referenceTransactionId: parsed.referenceTransactionId,
      tranNo: parsed.tranNo,
    });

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
