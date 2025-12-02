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
import { ChildGenderEnum, contentsProcess, db } from "@/db";
import { DisplayTargetEnum } from "@/db/schema/contents.enum";
import { eq } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { parseAsync } from "valibot";
import { convertCheckboxListToString } from "../../_service/utils/convert-checkbox-list-to-string";
import { UpdateProcessModel, type UpdateProcessModelType } from "./models";

const actionName = "updateProcessAction";

/**
 * 手続き情報を更新する
 */
export async function updateProcessAction(props: {
  data: UpdateProcessModelType;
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

    const parsed = await parseAsync(UpdateProcessModel, props.data);

    // 手続き情報の取得
    const [process] = await db
      .select({
        id: contentsProcess.id,
        title: contentsProcess.title,
        status: contentsProcess.status,
      })
      .from(contentsProcess)
      .where(eq(contentsProcess.id, parsed.id));

    if (!process) {
      throw new UnexpectedError("手続き情報が見つかりません", {
        cause: {
          title: "手続き情報が見つかりません",
          additionalData: props.data,
        },
      });
    }

    // titleまたはiconUrlが指定されている場合、基本情報を更新
    if (
      parsed.title !== undefined ||
      parsed.iconUrl !== undefined ||
      parsed.categoryId !== undefined ||
      parsed.linkUrl !== undefined ||
      parsed.frequentlyUsed !== undefined ||
      parsed.displayOrder !== undefined
    ) {
      await db
        .update(contentsProcess)
        .set({
          title: parsed.title,
          iconUrl: parsed.iconUrl,
          categoryId: parsed.categoryId === "unset" ? null : parsed.categoryId,
          linkUrl: parsed.linkUrl,
          frequentlyUsed: parsed.frequentlyUsed,
          displayOrder: parsed.displayOrder,
        })
        .where(eq(contentsProcess.id, parsed.id));
    }

    // 表示範囲の設定が指定されている場合、表示範囲を更新
    if (parsed.displayTarget !== undefined) {
      // 表示範囲の設定が指定されている場合、表示範囲を更新
      await db
        .update(contentsProcess)
        .set(
          // nullの場合は全ての表示範囲をクリア
          parsed.displayTarget === null
            ? {
                displayTarget: DisplayTargetEnum.ALL,
                memberAgeMin: null,
                memberAgeMax: null,
                married: null,
                hasChildren: null,
                childGender: ChildGenderEnum.UNSPECIFIED,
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
                childGender: parsed.displayTarget?.childGender,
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
        .where(eq(contentsProcess.id, parsed.id));
    }

    // キャッシュの更新（単体は頻度が少ないため更新しない）
    revalidateTag("all-process-content-list"); // 手続き一覧取得用タグのキャッシュを更新
    revalidatePath("/home"); // トップページのキャッシュを更新

    logServerActionSuccess({
      actionName,
      user,
    });
    return {
      ok: true,
      data: {
        title: parsed.title ?? process.title,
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
