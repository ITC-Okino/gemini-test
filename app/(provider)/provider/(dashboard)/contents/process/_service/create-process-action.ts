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
import { contentsProcess, db } from "@/db";
import { revalidatePath, revalidateTag } from "next/cache";
import { parseAsync } from "valibot";
import { convertCheckboxListToString } from "../../_service/utils/convert-checkbox-list-to-string";
import { CreateProcessModel, type CreateProcessModelType } from "./models";

const actionName = "createProcessAction";

/**
 * 手続き情報を追加する
 */
export async function createProcessAction(props: {
  data: CreateProcessModelType;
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

    const parsed = await parseAsync(CreateProcessModel, props.data);

    // トランザクション開始
    const process = await db.transaction(async (tx) => {
      // 手続き情報の追加
      const [process] = await tx
        .insert(contentsProcess)
        .values({
          title: parsed.title,
          iconUrl: parsed.iconUrl,
          categoryId: parsed.categoryId,
          linkUrl: parsed.linkUrl,
          frequentlyUsed: parsed.frequentlyUsed,
          displayOrder: parsed.displayOrder,
          displayTarget: parsed.displayTarget.displayTarget,
          memberAgeMin: parsed.displayTarget.memberAge?.memberAgeMin,
          memberAgeMax: parsed.displayTarget.memberAge?.memberAgeMax,
          married: convertYesNoUnsetToBoolean(parsed.displayTarget.married),
          hasChildren: convertYesNoUnsetToBoolean(
            parsed.displayTarget.hasChildren,
          ),
          childGender: parsed.displayTarget.childGender,
          childAgeMin: parsed.displayTarget.childAge?.childAgeMin,
          childAgeMax: parsed.displayTarget.childAge?.childAgeMax,
          residenceArea: convertCheckboxListToString(
            parsed.displayTarget.residenceArea,
          ),
          interestedGenres: convertCheckboxListToString(
            parsed.displayTarget.interestedGenres,
          ),
        })
        .returning({ id: contentsProcess.id });

      return process;
    });

    // キャッシュの更新（単体は頻度が少ないため更新しない）
    revalidateTag("all-process-content-list"); // 手続き一覧取得用タグのキャッシュを更新
    revalidatePath("/home"); // トップページのキャッシュを更新

    logServerActionSuccess({
      actionName,
      user,
      data: process,
    });
    return { ok: true, data: process };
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
