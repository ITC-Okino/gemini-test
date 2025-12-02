"use server";

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import {
  ChargeCancelCard,
  type ChargeCancelCardResponse,
} from "@/core/lib/coupon-system/services/card/chargeCancel";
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
import { ChargeCancelModel, type ChargeCancelModelType } from "./models";

const actionName = "chargeCancelAction";

/**
 * [概要]
 * バリューカードのチャージ取り消しを実行して返す
 */
export async function chargeCancelAction(props: ChargeCancelModelType): Promise<
  | { ok: true; data: ChargeCancelCardResponse }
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
    const parsed = parse(ChargeCancelModel, props);

    // バリューカードをチャージ取り消し
    const response = await ChargeCancelCard({
      type: "valuecard",
      methodType: null,
      cardNo: parsed.cardNo,
      pinCode: parsed.pinCode,
      providerTerminalId: paymentConnection.providerTerminalId,
      volume: parsed.volume,
      volumeType: parsed.type === "VALUE" ? "VALUE" : "POINT",
      referenceTransactionId: parsed.referenceTransactionId,
      tranNo: parsed.tranNo,
      referencePaymentId: parsed.referencePaymentId,
    });

    if (!response.isSuccess) {
      throw new Error("バリューカードのチャージ取り消しに失敗しました。");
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
