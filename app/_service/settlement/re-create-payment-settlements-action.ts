"use server";

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { type InferInput, parse } from "valibot";
import { queueCreatingPaymentSettlement } from "./queue-creating-payment-settlements";
import { creatingPaymentSettlementSchema } from "./settlement";

const actionName = "reCreatePaymentSettlementAction";

/**
 * 精算データ再作成。
 */
export async function reCreatePaymentSettlementAction(
  unsafeProps: InferInput<typeof creatingPaymentSettlementSchema>,
) {
  try {
    // ログインユーザーを取得
    const user = await checkCurrentUser();

    // ログを出力
    logServerAction({
      actionName,
      params: unsafeProps,
      user,
    });

    // 権限チェック
    checkUserAccess("provider", {
      role: "ADMIN",
      user,
    });

    // パラメータの検証
    const props = parse(creatingPaymentSettlementSchema, unsafeProps);

    // 再作成をキューイング
    await queueCreatingPaymentSettlement(props);

    // ログを出力
    logServerActionSuccess({
      actionName,
    });

    return { success: true };
  } catch (error) {
    logServerActionError({
      actionName,
      error: error as Error,
    });

    // 想定外のエラーが発生したとき
    if (error instanceof Error) {
      return {
        ok: false,
        cause: {
          title: "想定外のエラーが発生しました",
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }

    throw error;
  }
}
