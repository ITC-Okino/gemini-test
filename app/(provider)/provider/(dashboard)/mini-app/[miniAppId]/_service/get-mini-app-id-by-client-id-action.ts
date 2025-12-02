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

const actionName = "getMiniAppIdByClientIdAction";

/**
 * 戻り値の型。
 */
type GetMiniAppIdByClientIdReturnDataType = {
  id: string;
};

/**
 * [概要]
 * clientId からミニアプリの id を取得する。
 */
export async function getMiniAppIdByClientIdAction(props: {
  clientId: string;
}): Promise<
  | { ok: true; data?: GetMiniAppIdByClientIdReturnDataType }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
    const { clientId } = props;

    // ユーザーの認証チェック
    const user = await checkCurrentUser();

    // ユーザーの権限チェック（スーパーユーザーのみ）
    checkUserAccess("super", {
      user,
    });

    logServerAction({
      actionName,
      params: props,
      user,
    });

    // clientId からミニアプリの id を取得
    const result = await db
      .select({ id: oauthApplications.id })
      .from(oauthApplications)
      .where(eq(oauthApplications.clientId, clientId))
      .limit(1)
      .get();

    if (!result) {
      return {
        ok: false,
        cause: {
          title: "ミニアプリが見つかりませんでした",
          description:
            "指定されたクライアントIDに対応するミニアプリが存在しません。",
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
      data: result,
    };

    // ↓ 想定外のエラーが発生したとき
  } catch (e) {
    if (e instanceof Error) {
      logServerActionError({
        actionName,
        error: e,
      });
      return {
        ok: false,
        cause: {
          title: "ミニアプリIDの取得に失敗しました",
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }
    throw e;
  }
}
