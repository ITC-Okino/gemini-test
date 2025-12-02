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
import { eq } from "drizzle-orm";
import { parse } from "valibot";
import { ReorderPointCategoryModel } from "./models";

const actionName = "reorderPointCategoryAction";

/**
 * [概要]
 * ポイント種別を並び替える
 *
 * [詳細]
 * - displayOrderの変わった値を全て置き換えるのは大変なので、リセットする。
 *
 * [補足]
 * -
 */
export async function reorderPointCategoryAction(props: {
  pointCategoryIds: string[];
}): Promise<
  | { ok: true }
  | {
      ok: false;
      cause: ErrorResponseBody;
    }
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

    const parsed = parse(ReorderPointCategoryModel, props.pointCategoryIds);

    // データの件数が不一致の場合はエラー
    const current = await db.select().from(pointCategories);

    if (current.length !== parsed.length) {
      throw new UnexpectedError("ポイント種別の件数が不一致です", {
        cause: {
          title: "ポイント種別の件数が不一致です",
          description: "ポイント種別の件数が不一致です",
          additionalData: {
            current: current,
            parsed: parsed,
          },
        },
      });
    }

    // ポイントカテゴリIDで現在のDBと不一致のものがあればエラー
    // 順番の並び替えのみ
    for (const item of current) {
      if (!props.pointCategoryIds.includes(item.id)) {
        throw new UnexpectedError("ポイント種別が見つかりません", {
          cause: {
            title: "ポイント種別が見つかりません",
            description: "ポイント種別が見つかりません",
            additionalData: {
              current: current,
              parsed: parsed,
            },
          },
        });
      }
    }

    // トランザクションを担保して一括更新
    await db.transaction(async (tx) => {
      for (const [index, id] of parsed.entries()) {
        await tx
          .update(pointCategories)
          .set({
            displayOrder: index,
          })
          .where(eq(pointCategories.id, id));
      }
    });

    // 正常終了
    logServerActionSuccess({
      actionName,
      user,
    });
    return { ok: true };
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
          title: "想定外のエラーが発生しました",
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }
    throw e;
  }
}
