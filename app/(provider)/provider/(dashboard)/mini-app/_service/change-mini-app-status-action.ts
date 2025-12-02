"use server";

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db, oauthApplications } from "@/db";
import { eq } from "drizzle-orm";
import { parse } from "valibot";
import {
  ChangeMiniAppStatusModel,
  type ChangeMiniAppStatusModelType,
} from "./models";

const actionName = "changeMiniAppStatusAction";

/**
 * [概要]
 * ミニアプリのステータス（disabled）を変更する。
 */
export async function changeMiniAppStatusAction(props: {
  data: ChangeMiniAppStatusModelType;
}): Promise<
  | { ok: true; data?: { disabled: boolean } }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
    const user = await checkCurrentUser();

    logServerAction({
      actionName,
      params: props,
      user,
    });

    // ユーザーの権限チェック（スーパーユーザーのみ）
    checkUserAccess("super", {
      user,
    });

    const parsed = parse(ChangeMiniAppStatusModel, props.data);

    // ステータスの更新
    const [result] = await db
      .update(oauthApplications)
      .set({
        disabled: parsed.disabled,
      })
      .where(eq(oauthApplications.id, parsed.id))
      .returning({
        disabled: oauthApplications.disabled,
      });

    // 更新対象がない場合
    if (!result) {
      return {
        ok: false,
        cause: {
          title: "ミニアプリが見つかりませんでした",
          description: "指定されたIDに対応するミニアプリが存在しません。",
        },
      };
    }

    // 正常終了
    logServerActionSuccess({
      actionName,
      user,
      data: result,
    });

    return {
      ok: true,
      data: {
        disabled: result.disabled,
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
