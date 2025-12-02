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
import { count, max } from "drizzle-orm";
import { parseAsync } from "valibot";
import {
  CreatePointCategoryModel,
  type CreatePointCategoryModelType,
} from "./models";

const actionName = "createPointCategoryAction";

// 作成可能な最大件数
const MAX_CATEGORIES = 7;

/**
 * ポイント種別を追加する
 */
export async function createPointCategoryAction({
  data,
  maxCategories = MAX_CATEGORIES,
}: {
  data: CreatePointCategoryModelType;
  maxCategories?: number;
}): Promise<
  { ok: true; data?: { id: string } } | { ok: false; cause: ErrorResponseBody }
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
      params: { data, maxCategories },
      user,
    });

    const parsed = await parseAsync(CreatePointCategoryModel, data);

    // 件数チェック
    const [countResult] = await db
      .select({ count: count() })
      .from(pointCategories);

    if (countResult.count >= maxCategories) {
      throw new UnexpectedError("これ以上ポイント種別を作成できません", {
        cause: {
          title: "登録できません",
          description: `ポイント種別は最大${maxCategories}件までしか作成できません`,
        } as ErrorResponseBody,
      });
    }

    // 現在の最大displayOrderを取得
    const [maxOrder] = await db
      .select({
        maxOrder: max(pointCategories.displayOrder),
      })
      .from(pointCategories);

    // 新規追加
    const [result] = await db
      .insert(pointCategories)
      .values({
        name: parsed.name,
        description: parsed.description,
        displayOrder: (maxOrder.maxOrder ?? 0) + 1,
      })
      .returning({ id: pointCategories.id });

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
