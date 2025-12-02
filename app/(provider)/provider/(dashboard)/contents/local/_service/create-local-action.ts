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
import { contentsLocal, contentsLocalBody, db } from "@/db";
import { revalidatePath, revalidateTag } from "next/cache";
import { parseAsync } from "valibot";
import { convertCheckboxListToString } from "../../_service/utils/convert-checkbox-list-to-string";
import { convertChildGenderToNullable } from "../../_service/utils/convert-gender";
import { CreateLocalModel, type CreateLocalModelType } from "./models";

const actionName = "createLocalAction";

/**
 * 地域情報を追加する
 */
export async function createLocalAction(props: {
  data: CreateLocalModelType;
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
      params: props,
      user,
    });

    const parsed = await parseAsync(CreateLocalModel, props.data);

    // トランザクション開始
    const local = await db.transaction(async (tx) => {
      // 地域情報の追加
      const [local] = await tx
        .insert(contentsLocal)
        .values({
          title: parsed.title,
          description: parsed.description,
          slug: parsed.slug,
          heading: parsed.body?.heading
            ? parsed.body.heading.slice(0, 100)
            : null,
          imageUrl: parsed.image,
          categoryId: parsed.categoryId === "unset" ? null : parsed.categoryId,
          linkUrl: parsed.linkUrl,
          displayTarget: parsed.displayTarget.displayTarget,
          memberAgeMin: parsed.displayTarget.memberAge?.memberAgeMin,
          memberAgeMax: parsed.displayTarget.memberAge?.memberAgeMax,
          married: convertYesNoUnsetToBoolean(parsed.displayTarget.married),
          hasChildren: convertYesNoUnsetToBoolean(
            parsed.displayTarget.hasChildren,
          ),
          childGender: convertChildGenderToNullable(
            parsed.displayTarget.childGender,
          ),
          childAgeMin: parsed.displayTarget.childAge?.childAgeMin,
          childAgeMax: parsed.displayTarget.childAge?.childAgeMax,
          residenceArea: convertCheckboxListToString(
            parsed.displayTarget.residenceArea,
          ),
          interestedGenres: convertCheckboxListToString(
            parsed.displayTarget.interestedGenres,
          ),
        })
        .returning({
          id: contentsLocal.id,
          slug: contentsLocal.slug,
        });

      // 地域情報本文の追加
      if (parsed.body?.content) {
        await tx.insert(contentsLocalBody).values({
          localId: local.id,
          content: parsed.body.content,
        });
      }

      return local;
    });

    // キャッシュの更新
    revalidateTag("all-local-content-list"); // 地域一覧取得用タグのキャッシュを更新
    revalidatePath(`/contents/local/${local.slug}`); // 地域単体ページのキャッシュを更新（slug は変更可能なので過去のキャッシュが残っている可能性あるためクリア）

    logServerActionSuccess({
      actionName,
      user,
      data: local,
    });
    return { ok: true, data: local };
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
