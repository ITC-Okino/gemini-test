"use server";

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import {
  type ChargeCardResponse,
  chargeCard,
} from "@/core/lib/coupon-system/services/card/charge";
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
import { ChargeModel, type ChargeModelType } from "./models";

const actionName = "chargeAction";

/**
 * [概要]
 * バリューカードのチャージを実行して返す
 */
export async function chargeAction(props: ChargeModelType): Promise<
  | { ok: true; data: ChargeCardResponse }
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
    const parsed = parse(ChargeModel, props);

    // バリューカードをチャージ
    const response = await chargeCard({
      type: "valuecard",
      methodType: null,
      cardNo: parsed.cardNo,
      pinCode: parsed.pinCode,
      providerTerminalId: paymentConnection.providerTerminalId,
      value: parsed.type === "VALUE" ? parsed.volume : 0,
      point: parsed.type === "POINT" ? parsed.volume : 0,
    });

    if (!response.isSuccess) {
      throw new Error("バリューカードのチャージに失敗しました。");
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
