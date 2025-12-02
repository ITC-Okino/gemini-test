"use server";

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { UnexpectedError } from "@/core/lib/exceptions";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db, pointCategories } from "@/db";
import { and, eq } from "drizzle-orm";

const actionName = "deletePointCategoryAction";

/**
 * ポイント種別を削除する
 */
export async function deletePointCategoryAction(props: {
  id: string;
}): Promise<{ ok: true } | { ok: false; cause: ErrorResponseBody }> {
  try {
    const user = await checkCurrentUser();

    // ユーザーの権限チェック（自治体管理者、または、その上位権限を持つユーザーのみ）
    checkUserAccess("provider", {
      role: "ADMIN",
      user,
    });

    logServerAction({
      actionName,
      params: props,
      user,
    });

    // 固定カテゴリは削除できない
    const [fixedCategory] = await db
      .select()
      .from(pointCategories)
      .where(eq(pointCategories.id, props.id))
      .limit(1);
    if (fixedCategory.fixed) {
      throw new UnexpectedError("固定カテゴリは削除できません", {
        cause: {
          title: "削除できません",
          description: "固定カテゴリは削除できません",
          additionalData: props,
        },
      });
    }

    // 削除
    await db.delete(pointCategories).where(
      and(
        eq(pointCategories.id, props.id),
        eq(pointCategories.fixed, false), // 固定カテゴリは削除できない
      ),
    );

    logServerActionSuccess({
      actionName,
      user,
    });
    return { ok: true };
  } catch (e) {
    if (e instanceof Error) {
      logServerActionError({
        actionName,
        error: e,
      });
      return {
        ok: false,
        cause: {
          title: "想定外のエラーが発生しました",
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }
    throw e;
  }
}
