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
import { parseAsync } from "valibot";
import { UpdateMiniAppModel, type UpdateMiniAppModelType } from "./models";

const actionName = "updateMiniAppAction";

/**
 * 戻り値の型。
 */
type UpdateMiniAppReturnDataType = {
  id: string;
};

/**
 * [概要]
 * ミニアプリを更新する。
 */
export async function updateMiniAppAction(props: {
  data: UpdateMiniAppModelType;
}): Promise<
  | { ok: true; data?: UpdateMiniAppReturnDataType }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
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

    // モデルのバリデーション
    const parsed = await parseAsync(UpdateMiniAppModel, props.data);

    // リダイレクトURLを配列からカンマ区切りに変換
    const redirectURLs = parsed.redirectURLs
      ? parsed.redirectURLs
          .split("\n")
          .map((url) => url.trim())
          .filter((url) => url.length > 0)
          .join(",")
      : undefined;

    // ミニアプリ情報を更新
    const [updated] = await db
      .update(oauthApplications)
      .set({
        name: parsed.name,
        redirectURLs,
        disabled: parsed.disabled,
      })
      .where(eq(oauthApplications.id, parsed.id))
      .returning({ id: oauthApplications.id });

    // 正常終了
    logServerActionSuccess({
      actionName,
      user,
      data: updated,
    });

    return {
      ok: true,
      data: updated,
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
          title: "ミニアプリの更新に失敗しました",
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }
    throw e;
  }
}
