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
import { convertYesNoUnsetToBoolean } from "@/core/lib/utils/boolean";
import { db } from "@/db";
import { contentsProcessCategories } from "@/db/schema/contents";
import { DisplayTargetEnum } from "@/db/schema/contents.enum";
import { eq } from "drizzle-orm";
import { revalidateTag } from "next/cache";
import { parseAsync } from "valibot";
import { convertCheckboxListToString } from "../../../_service/utils/convert-checkbox-list-to-string";
import { convertChildGenderToNullable } from "../../../_service/utils/convert-gender";
import {
  UpdateContentsProcessCategoryModel,
  type UpdateContentsProcessCategoryModelType,
} from "./models";

const actionName = "updateContentsProcessCategoryAction";

/**
 * 手続きカテゴリを更新する
 */
export default async function updateContentsProcessCategoryAction({
  data,
}: {
  data: UpdateContentsProcessCategoryModelType;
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

    const parsed = await parseAsync(UpdateContentsProcessCategoryModel, data);

    const [result] = await db
      .update(contentsProcessCategories)
      .set(
        parsed.displayTarget === null
          ? {
              // クリアして保存実行時の処理
              name: parsed.name,
              displayTarget: DisplayTargetEnum.ALL,
              memberAgeMin: null,
              memberAgeMax: null,
              residenceArea: null,
              interestedGenres: null,
              married: null,
              hasChildren: null,
              childGender: null,
              childAgeMin: null,
              childAgeMax: null,
            }
          : {
              // 更新実行時の処理
              name: parsed.name,
              displayTarget: parsed.displayTarget?.displayTarget,
              memberAgeMin: parsed.displayTarget?.memberAge?.memberAgeMin,
              memberAgeMax: parsed.displayTarget?.memberAge?.memberAgeMax,
              residenceArea: convertCheckboxListToString(
                parsed.displayTarget?.residenceArea,
              ),
              interestedGenres: convertCheckboxListToString(
                parsed.displayTarget?.interestedGenres,
              ),
              married: convertYesNoUnsetToBoolean(
                parsed.displayTarget?.married,
              ),
              hasChildren: convertYesNoUnsetToBoolean(
                parsed.displayTarget?.hasChildren,
              ),
              childGender: convertChildGenderToNullable(
                parsed.displayTarget?.childGender,
              ),
              childAgeMin: parsed.displayTarget?.childAge?.childAgeMin,
              childAgeMax: parsed.displayTarget?.childAge?.childAgeMax,
            },
      )
      .where(eq(contentsProcessCategories.id, parsed.id))
      .returning({
        id: contentsProcessCategories.id,
        name: contentsProcessCategories.name,
      });

    // キャッシュの更新（単体は頻度が少ないため更新しない）
    revalidateTag("all-process-category-list"); // 手続きカテゴリ一覧取得用タグのキャッシュを更新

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
          title: "想定外のエラーが発生しました",
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }
    throw error;
  }
}
