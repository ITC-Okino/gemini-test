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
import { type ActiveStatus, db, providerMembers } from "@/db";
import { and, eq, not } from "drizzle-orm";
import { parse } from "valibot";
import {
  ChangeProviderMemberActiveModel,
  type ChangeProviderMemberActiveModelType,
} from "./models";

const actionName = "changeProviderMemberActiveAction";

/**
 * [概要]
 * 自治体メンバーのアクティブ状態を変更する
 */
export async function changeProviderMemberActiveAction(props: {
  data: ChangeProviderMemberActiveModelType;
}): Promise<
  | { ok: true; data?: { status: ActiveStatus } }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
    const user = await checkCurrentUser();

    logServerAction({
      actionName,
      params: props,
      user,
    });

    // ユーザーの権限チェック（運営会社の管理者 or 自治体の管理者のみ）
    checkUserAccess("provider", {
      role: "ADMIN",
      user,
    });

    const parsed = parse(ChangeProviderMemberActiveModel, props.data);

    // ステータスの更新
    const [result] = await db
      .update(providerMembers)
      .set({
        status: parsed.status,
      })
      .where(
        and(
          eq(providerMembers.id, parsed.id),
          not(eq(providerMembers.userId, user.id)),
        ),
      )
      .returning({
        status: providerMembers.status,
      });

    // 正常終了
    logServerActionSuccess({
      actionName,
      user,
      data: result,
    });

    return {
      ok: true,
      data: {
        status: result.status,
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
