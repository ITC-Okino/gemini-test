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
import { db, providerDivisions } from "@/db";
import { eq } from "drizzle-orm";
import { parseAsync } from "valibot";
import {
  UpdateProviderDivisionModel,
  type UpdateProviderDivisionModelType,
} from "./model";

const actionName = "updateProviderDivisionAction";

// 戻り値の型
type UpdateProviderDivisionReturnDataType = {
  id: string;
};

/**
 * [概要]
 * 自治体部門を更新する
 */
export async function updateProviderDivisionAction(props: {
  data: UpdateProviderDivisionModelType;
}): Promise<
  | { ok: true; data?: UpdateProviderDivisionReturnDataType }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
    // ユーザーの認証チェック
    const user = await checkCurrentUser();

    // ユーザーの権限チェック（自治体担当者、または、その上位権限を持つユーザーのみ）
    checkUserAccess("provider", {
      role: "ADMIN",
      user,
    });

    logServerAction({
      actionName,
      params: props,
      user,
    });

    // modelのバリデーション
    const parsed = await parseAsync(UpdateProviderDivisionModel, props.data);

    // 部門情報を更新
    const [updated] = await db
      .update(providerDivisions)
      .set({
        customId: parsed.customId,
        name: parsed.name,
        signature: parsed.signature?.content,
      })
      .where(eq(providerDivisions.id, parsed.id))
      .returning({
        id: providerDivisions.id,
      });

    // 正常終了
    logServerActionSuccess({
      actionName,
      user,
      data: updated,
    });
    return { ok: true, data: updated };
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
          title: "部門の更新に失敗しました",
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }
    throw e;
  }
}
