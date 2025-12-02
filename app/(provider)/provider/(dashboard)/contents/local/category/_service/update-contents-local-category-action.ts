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
import { eq } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { parseAsync } from "valibot";
import {
  UpdateContentsLocalCategoryModel,
  type UpdateContentsLocalCategoryModelType,
} from "./models";

const actionName = "updateContentsLocalCategoryAction";

/**
 * [概要]
 * 地域情報カテゴリを更新する
 */
export default async function updateContentsLocalCategoryAction({
  data,
}: {
  data: UpdateContentsLocalCategoryModelType;
}): Promise<
  | { ok: true; data?: { id: string; name: string } }
  | { ok: false; cause: ErrorResponseBody }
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
      params: { data },
      user,
    });

    const parsed = await parseAsync(UpdateContentsLocalCategoryModel, data);

    const [result] = await db
      .update(contentsLocalCategories)
      .set({
        name: parsed.name,
        slug: parsed.slug,
        image: parsed.image,
        description: parsed.description,
      })
      .where(eq(contentsLocalCategories.id, parsed.id))
      .returning({
        id: contentsLocalCategories.id,
        name: contentsLocalCategories.name,
      });

    // キャッシュの更新
    revalidateTag("all-local-category-list"); // 地域カテゴリ一覧取得用タグのキャッシュを更新
    revalidatePath(`/contents/local/category/${parsed.slug}`); // 地域カテゴリ単体ページのキャッシュを更新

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
