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
import { db } from "@/db";
import { contentsProcessCategories } from "@/db/schema/contents";
import { eq } from "drizzle-orm";
import { revalidateTag } from "next/cache";
import { parse } from "valibot";
import { ReorderContentsProcessCategoryModel } from "./models";

const actionName = "reorderContentsProcessCategoryAction";

type Input = {
  categoryIds: string[];
};

/**
 * [概要]
 * 手続きカテゴリの並び替え
 *
 * [詳細]
 * - displayOrderの変わった値を全て置き換えるのは大変なので、リセットする。
 */
export async function reorderContentsProcessCategoryAction({
  categoryIds,
}: Input): Promise<
  | { ok: true }
  | {
      ok: false;
      cause: ErrorResponseBody;
    }
> {
  try {
    const user = await checkCurrentUser();

    // ユーザーの権限チェック（自治体担当者、または、その上位権限を持つユーザーのみ）
    checkUserAccess("provider", {
      role: "MEMBER",
      user,
    });

    logServerAction({
      actionName,
      params: { categoryIds },
      user,
    });

    const parsed = parse(ReorderContentsProcessCategoryModel, categoryIds);

    // データの件数が不一致の場合はエラー
    const current = await db.select().from(contentsProcessCategories);

    if (current.length !== parsed.length) {
      throw new UnexpectedError("手続きカテゴリの件数が不一致です", {
        cause: {
          title: "手続きカテゴリの件数が不一致です",
          description: "手続きカテゴリの件数が不一致です",
          additionalData: {
            current: current,
            parsed: parsed,
          },
        },
      });
    }

    // カテゴリIDで現在のDBと不一致のものがあればエラー
    for (const item of current) {
      if (!categoryIds.includes(item.id)) {
        throw new UnexpectedError("手続きカテゴリが見つかりません", {
          cause: {
            title: "手続きカテゴリが見つかりません",
            description: "手続きカテゴリが見つかりません",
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
          .update(contentsProcessCategories)
          .set({
            displayOrder: index,
          })
          .where(eq(contentsProcessCategories.id, id));
      }
    });

    // キャッシュの更新（単体は頻度が少ないため更新しない）
    revalidateTag("all-process-category-list"); // 手続きカテゴリ一覧取得用タグのキャッシュを更新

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
