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
import { convertYesNoUnsetToBoolean } from "@/core/lib/utils/boolean";
import { contentsLocal, contentsLocalBody, db } from "@/db";
import { DisplayTargetEnum } from "@/db/schema/contents.enum";
import { eq } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { parseAsync } from "valibot";
import { convertCheckboxListToString } from "../../_service/utils/convert-checkbox-list-to-string";
import { convertChildGenderToNullable } from "../../_service/utils/convert-gender";
import { UpdateLocalModel, type UpdateLocalModelType } from "./models";

const actionName = "updateLocalAction";

/**
 * 地域情報を更新する
 */
export async function updateLocalAction(props: {
  data: UpdateLocalModelType;
}): Promise<
  | { ok: true; data?: { title: string } }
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
      params: props,
      user,
    });

    const parsed = await parseAsync(UpdateLocalModel, props.data);

    // 地域情報の取得
    const [local] = await db
      .select({
        id: contentsLocal.id,
        title: contentsLocal.title,
        status: contentsLocal.status,
      })
      .from(contentsLocal)
      .where(eq(contentsLocal.id, parsed.id));

    if (!local) {
      throw new UnexpectedError("地域情報が見つかりません", {
        cause: {
          title: "地域情報が見つかりません",
          additionalData: props.data,
        },
      });
    }

    // titleまたはslugが指定されている場合、基本情報を更新
    if (
      parsed.title !== undefined ||
      parsed.slug !== undefined ||
      parsed.description !== undefined ||
      parsed.image !== undefined ||
      parsed.categoryId !== undefined ||
      parsed.linkUrl !== undefined ||
      parsed.body?.heading !== undefined
    ) {
      await db
        .update(contentsLocal)
        .set({
          title: parsed.title,
          description: parsed.description,
          slug: parsed.slug,
          imageUrl: parsed.image,
          categoryId: parsed.categoryId === "unset" ? null : parsed.categoryId,
          linkUrl: parsed.linkUrl,
          heading: parsed.body?.heading?.slice(0, 100),
        })
        .where(eq(contentsLocal.id, parsed.id));
    }

    // 表示範囲の設定が指定されている場合、表示範囲を更新
    if (parsed.displayTarget !== undefined) {
      // 表示範囲の設定が指定されている場合、表示範囲を更新
      await db
        .update(contentsLocal)
        .set(
          // nullの場合は全ての表示範囲をクリア
          parsed.displayTarget === null
            ? {
                displayTarget: DisplayTargetEnum.ALL,
                memberAgeMin: null,
                memberAgeMax: null,
                married: null,
                hasChildren: null,
                childGender: null,
                childAgeMin: null,
                childAgeMax: null,
                residenceArea: null,
                interestedGenres: null,
              }
            : {
                displayTarget: parsed.displayTarget?.displayTarget,
                memberAgeMin: parsed.displayTarget?.memberAge?.memberAgeMin,
                memberAgeMax: parsed.displayTarget?.memberAge?.memberAgeMax,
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
                residenceArea: convertCheckboxListToString(
                  parsed.displayTarget?.residenceArea,
                ),
                interestedGenres: convertCheckboxListToString(
                  parsed.displayTarget?.interestedGenres,
                ),
              },
        )
        .where(eq(contentsLocal.id, parsed.id));
    }

    // お知らせ本文の更新
    if (parsed.body?.content !== undefined) {
      const [existingBody] = await db
        .select()
        .from(contentsLocalBody)
        .where(eq(contentsLocalBody.localId, parsed.id));

      if (existingBody) {
        await db
          .update(contentsLocalBody)
          .set({
            content: parsed.body?.content,
          })
          .where(eq(contentsLocalBody.localId, parsed.id));
      } else {
        await db.insert(contentsLocalBody).values({
          localId: parsed.id,
          content: parsed.body?.content,
        });
      }
    }

    // キャッシュの更新
    revalidateTag("all-local-content-list"); // 地域一覧取得用タグのキャッシュを更新
    revalidatePath(`/contents/local/${parsed.slug}`); // 地域単体ページのキャッシュを更新（slug は変更可能なので過去のキャッシュが残っている可能性あるためクリア）

    logServerActionSuccess({
      actionName,
      user,
    });
    return {
      ok: true,
      data: {
        title: parsed.title ?? local.title,
      },
    };
  } catch (e) {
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
