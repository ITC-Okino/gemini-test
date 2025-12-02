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
import { contentsInformation, contentsInformationBody, db } from "@/db";
import {
  DisplayTargetEnum,
  SearchConditionEnum,
} from "@/db/schema/contents.enum";
import { eq } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { parseAsync } from "valibot";
import { convertCheckboxListToString } from "../../_service/utils/convert-checkbox-list-to-string";
import { convertChildGenderToNullable } from "../../_service/utils/convert-gender";
import {
  UpdateInformationModel,
  type UpdateInformationModelType,
} from "./models";
import { updateDisplayPeriod } from "./utils/update-display-period";

const actionName = "updateInformationAction";

/**
 * お知らせを更新する
 */
export async function updateInformationAction(props: {
  data: UpdateInformationModelType;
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

    const parsed = await parseAsync(UpdateInformationModel, props.data);

    // お知らせの取得
    const [information] = await db
      .select({
        id: contentsInformation.id,
        slug: contentsInformation.slug,
        title: contentsInformation.title,
        status: contentsInformation.status,
        priorityPeriod: contentsInformation.priorityPeriod,
      })
      .from(contentsInformation)
      .where(eq(contentsInformation.id, parsed.id));

    if (!information) {
      throw new UnexpectedError("お知らせが見つかりません", {
        cause: {
          title: "お知らせが見つかりません",
          additionalData: props.data,
        },
      });
    }

    // titleまたはslugが指定されている場合、基本情報を更新
    if (
      parsed.title !== undefined ||
      parsed.slug !== undefined ||
      parsed.linkUrl !== undefined ||
      parsed.body?.heading !== undefined
    ) {
      await db
        .update(contentsInformation)
        .set({
          title: parsed.title,
          slug: parsed.slug,
          linkUrl: parsed.linkUrl,
          heading: parsed.body?.heading?.slice(0, 100),
        })
        .where(eq(contentsInformation.id, parsed.id));
    }

    // undefinedの場合は更新しない
    if (parsed.displayTarget !== undefined) {
      // nullの場合は全ての表示範囲をクリア
      await db
        .update(contentsInformation)
        .set(
          parsed.displayTarget === null
            ? {
                // クリアして保存実行時の処理
                displayTarget: DisplayTargetEnum.ALL,
                searchCondition: SearchConditionEnum.AND,
                memberAgeMin: null,
                memberAgeMax: null,
                married: null,
                hasChildren: null,
                childGender: null,
                childAgeMin: null,
                childAgeMax: null,
                residenceArea: null,
                interestedGenres: null,
                priorityPeriod: 1,
              }
            : {
                // 更新実行時の処理
                displayTarget: parsed.displayTarget?.displayTarget,
                searchCondition: parsed.displayTarget?.searchCondition,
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
                priorityPeriod: parsed.displayTarget?.priorityPeriod,
              },
        )
        .where(eq(contentsInformation.id, parsed.id));
    }
    // 優先表示期間が変更されており、かつ公開中の場合は優先表示期間の日時を更新
    if (
      parsed.displayTarget?.priorityPeriod !== information.priorityPeriod &&
      information.status === "ACTIVE"
    ) {
      await updateDisplayPeriod({
        id: parsed.id,
        status: information.status,
        priorityPeriod: parsed.displayTarget?.priorityPeriod,
      });
    }

    // お知らせ本文の更新
    if (parsed.body?.content !== undefined) {
      const [existingBody] = await db
        .select({ id: contentsInformationBody.id })
        .from(contentsInformationBody)
        .where(eq(contentsInformationBody.informationId, parsed.id));

      if (existingBody) {
        await db
          .update(contentsInformationBody)
          .set({
            content: parsed.body.content,
          })
          .where(eq(contentsInformationBody.id, existingBody.id));
      } else {
        await db.insert(contentsInformationBody).values({
          informationId: parsed.id,
          content: parsed.body.content,
        });
      }
    }

    // キャッシュの更新
    revalidateTag("all-information-content-list"); // お知らせ一覧取得用タグのキャッシュを更新
    revalidatePath(`/contents/info/${parsed.slug || information.slug}`); // お知らせ単体ページのキャッシュを更新
    revalidatePath("/home"); // トップページのキャッシュを更新

    logServerActionSuccess({
      actionName,
      user,
    });
    return {
      ok: true,
      data: {
        title: parsed.title ?? information.title,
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
