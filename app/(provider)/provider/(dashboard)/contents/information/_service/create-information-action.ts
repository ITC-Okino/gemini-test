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
import { contentsInformation, contentsInformationBody, db } from "@/db";
import { revalidatePath, revalidateTag } from "next/cache";
import { parseAsync } from "valibot";
import { convertCheckboxListToString } from "../../_service/utils/convert-checkbox-list-to-string";
import { convertChildGenderToNullable } from "../../_service/utils/convert-gender";
import {
  CreateInformationModel,
  type CreateInformationModelType,
} from "./models";

const actionName = "createInformationAction";

/**
 * お知らせを追加する
 */
export async function createInformationAction(props: {
  data: CreateInformationModelType;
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

    const parsed = await parseAsync(CreateInformationModel, props.data);

    // お知らせの追加
    const [information] = await db
      .insert(contentsInformation)
      .values({
        title: parsed.title,
        slug: parsed.slug,
        // 頭の100文字を概要として保存する
        heading: parsed.body?.heading
          ? parsed.body.heading.slice(0, 100)
          : null,
        linkUrl: parsed.linkUrl,
        displayTarget: parsed.displayTarget.displayTarget,
        searchCondition: parsed.displayTarget.searchCondition,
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
        priorityPeriod: parsed.displayTarget.priorityPeriod,
      })
      .returning({
        id: contentsInformation.id,
        slug: contentsInformation.slug,
      });

    // お知らせ本文の追加
    if (parsed.body?.content) {
      await db.insert(contentsInformationBody).values({
        informationId: information.id,
        content: parsed.body.content,
      });
    }

    // キャッシュの更新
    revalidateTag("all-information-content-list"); // お知らせ一覧取得用タグのキャッシュを更新
    revalidatePath(`/contents/info/${information.slug}`); // お知らせ単体ページのキャッシュを更新（slug は変更可能なので過去のキャッシュが残っている可能性あるためクリア）
    revalidatePath("/home"); // トップページのキャッシュを更新

    logServerActionSuccess({
      actionName,
      user,
      data: information,
    });
    return { ok: true, data: information };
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
