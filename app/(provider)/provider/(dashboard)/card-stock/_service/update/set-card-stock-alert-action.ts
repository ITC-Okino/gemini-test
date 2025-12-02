"use server";

import { upsertProviderAlert } from "@/core/lib/alert/upsert-provider-alert";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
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
  SetProviderCardStockAlertModel,
  type SetProviderCardStockAlertModelType,
} from "./models";

const actionName = "setProviderCardStockAlertAction";

/**
 * [概要]
 * カード在庫アラート設定を更新する
 */
export async function setProviderCardStockAlertAction(props: {
  data: SetProviderCardStockAlertModelType;
}): Promise<
  | {
      ok: true;
      data: {
        name: string;
      };
    }
  | {
      ok: false;
      cause: ErrorResponseBody;
    }
> {
  try {
    const parsed = parse(SetProviderCardStockAlertModel, props.data);
    const user = await checkCurrentUser();
    // アクセス権限をチェック
    await checkUserAccess("provider", {
      user,
      role: "ADMIN",
    });
    logServerAction({
      actionName,
      params: props,
      user,
    });

    // カード在庫アラート設定を作成・更新
    await upsertProviderAlert({
      create: { cardStock: parsed.cardStock },
      update: { cardStock: parsed.cardStock },
    });

    // 正常終了
    logServerActionSuccess({
      actionName,
      user,
      data: {},
    });
    return {
      ok: true,
      data: {
        name: "残りカード枚数のアラート設定",
      },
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
