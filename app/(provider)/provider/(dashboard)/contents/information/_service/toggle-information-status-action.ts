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
import { contentsInformation, db } from "@/db";
import type { ContentsStatus } from "@/db/schema/contents.enum";
import { eq } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { parse } from "valibot";
import {
  ToggleInformationStatusModel,
  type ToggleInformationStatusModelType,
} from "./models";
import { updateDisplayPeriod } from "./utils/update-display-period";

const actionName = "toggleInformationStatusAction";

/**
 * [概要]
 * お知らせのステータスを変更する
 */
export async function toggleInformationStatusAction(props: {
  data: ToggleInformationStatusModelType;
}): Promise<
  | {
      ok: true;
      data?: {
        status: ContentsStatus;
      };
    }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
    // ユーザーの認証チェック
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

    const parsed = parse(ToggleInformationStatusModel, props.data);

    // 現在の情報を取得
    const [currentInfo] = await db
      .select({
        priorityPeriod: contentsInformation.priorityPeriod,
      })
      .from(contentsInformation)
      .where(eq(contentsInformation.id, parsed.id));

    if (!currentInfo) {
      return {
        ok: false,
        cause: {
          title: "お知らせが見つかりません",
          description: "指定されたお知らせが存在しません",
        },
      };
    }

    // ステータスと表示期間の更新
    const [result] = await db
      .update(contentsInformation)
      .set({
        status: parsed.status,
      })
      .where(eq(contentsInformation.id, parsed.id))
      .returning({
        slug: contentsInformation.slug,
        status: contentsInformation.status,
      });

    // 表示期間の更新
    await updateDisplayPeriod({
      id: parsed.id,
      status: parsed.status,
      priorityPeriod: currentInfo.priorityPeriod,
    });

    // キャッシュの更新
    revalidateTag("all-information-content-list"); // お知らせ一覧取得用タグのキャッシュを更新
    revalidatePath(`/contents/info/${result.slug}`); // お知らせ単体ページのキャッシュを更新
    revalidatePath("/home"); // トップページのキャッシュを更新

    // 正常終了
    logServerActionSuccess({
      actionName,
      user,
      data: result,
    });

    return {
      ok: true,
      data: {
        status: result.status,
      },
    };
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
          title: errorMessages.UnexpectedError,
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }
    throw e;
  }
}
