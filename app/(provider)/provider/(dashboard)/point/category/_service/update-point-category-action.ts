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
import { and, eq, not } from "drizzle-orm";
import { parseAsync } from "valibot";
import {
  UpdatePointCategoryModel,
  type UpdatePointCategoryModelType,
} from "./models";

const actionName = "updatePointCategoryAction";

/**
 * ポイント種別を更新する
 */
export async function updatePointCategoryAction(props: {
  data: UpdatePointCategoryModelType;
}): Promise<
  | { ok: true; data: { id: string; name: string } }
  | { ok: false; cause: ErrorResponseBody }
> {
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

    const parsed = await parseAsync(UpdatePointCategoryModel, props.data);

    // 固定カテゴリは更新できない
    const [fixedCategory] = await db
      .select()
      .from(pointCategories)
      .where(eq(pointCategories.id, parsed.id))
      .limit(1);
    if (fixedCategory.fixed) {
      throw new UnexpectedError("固定カテゴリは更新できません", {
        cause: {
          title: "更新できません",
          description: "固定カテゴリは更新できません",
          additionalData: parsed,
        } as ErrorResponseBody,
      });
    }

    // 重複チェック
    if (parsed.name) {
      const [existing] = await db
        .select()
        .from(pointCategories)
        .where(
          and(
            eq(pointCategories.name, parsed.name),
            not(eq(pointCategories.id, parsed.id)),
          ),
        )
        .limit(1);

      if (existing) {
        throw new UnexpectedError("ポイント種別名が重複しています", {
          cause: {
            title: "更新できません",
            description: "ポイント種別名が重複しています",
          } as ErrorResponseBody,
        });
      }
    }

    // 更新
    const [result] = await db
      .update(pointCategories)
      .set({
        name: parsed.name,
        description: parsed.description,
      })
      .where(
        and(
          eq(pointCategories.id, parsed.id),
          eq(pointCategories.fixed, false), // 固定カテゴリは更新できない
        ),
      )
      .returning({
        id: pointCategories.id,
        name: pointCategories.name,
      });

    logServerActionSuccess({
      actionName,
      user,
      data: result,
    });
    return { ok: true, data: result };
  } catch (e) {
    if (e instanceof Error) {
      logServerActionError({
        actionName,
        error: e,
      });

      if (e instanceof UnexpectedError && e.cause) {
        return {
          ok: false,
          cause: e.cause as ErrorResponseBody,
        };
      }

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
