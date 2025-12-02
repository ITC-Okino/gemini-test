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
import { db } from "@/db";
import { contentsLocalCategories } from "@/db/schema/contents";
import { revalidatePath, revalidateTag } from "next/cache";
import { parseAsync } from "valibot";
import {
  CreateContentsLocalCategoryModel,
  type CreateContentsLocalCategoryModelType,
} from "./models";

const actionName = "createContentsLocalCategoryAction";

/**
 * [概要]
 * 地域情報カテゴリを作成する
 */
export default async function createContentsLocalCategoryAction({
  data,
}: {
  data: CreateContentsLocalCategoryModelType;
}): Promise<
  { ok: true; data?: { id: string } } | { ok: false; cause: ErrorResponseBody }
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
      params: data,
      user,
    });

    const parsed = await parseAsync(CreateContentsLocalCategoryModel, data);

    const [result] = await db
      .insert(contentsLocalCategories)
      .values({
        name: parsed.name,
        slug: parsed.slug,
        image: parsed.image,
        description: parsed.description,
      })
      .returning({
        id: contentsLocalCategories.id,
        slug: contentsLocalCategories.slug,
      });

    // キャッシュの更新
    revalidateTag("all-local-category-list"); // 地域カテゴリ一覧取得用タグのキャッシュを更新
    revalidatePath(`/contents/local/category/${result.slug}`); // 地域カテゴリ単体ページのキャッシュを更新（slug は変更可能なので過去のキャッシュが残っている可能性あるためクリア）

    logServerActionSuccess({
      actionName,
      user,
      data: result,
    });

    return {
      ok: true,
      data: result,
    };
  } catch (error) {
    if (error instanceof Error) {
      logServerActionError({
        actionName,
        error,
      });
      return {
        ok: false,
        cause: {
          title: errorMessages.UnexpectedError,
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }
    throw error;
  }
}
