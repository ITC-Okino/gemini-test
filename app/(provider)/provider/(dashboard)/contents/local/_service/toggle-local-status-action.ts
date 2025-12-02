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
import { contentsLocal, db } from "@/db";
import {
  type ContentsStatus,
  ContentsStatusEnum,
} from "@/db/schema/contents.enum";
import { eq } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { parse } from "valibot";
import {
  ToggleLocalStatusModel,
  type ToggleLocalStatusModelType,
} from "./models";

const actionName = "toggleLocalStatusAction";

/**
 * [概要]
 * 地域情報のステータスを変更する
 */
export async function toggleLocalStatusAction(props: {
  data: ToggleLocalStatusModelType;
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

    const parsed = parse(ToggleLocalStatusModel, props.data);

    // 現在の情報を取得
    const currentLocal = await db
      .select({
        id: contentsLocal.id,
      })
      .from(contentsLocal)
      .where(eq(contentsLocal.id, parsed.id))
      .get();

    if (!currentLocal) {
      return {
        ok: false,
        cause: {
          title: "地域情報が見つかりません",
          description: "指定された地域情報が存在しません",
        },
      };
    }

    // ステータスの更新
    const now = new Date();
    const [result] = await db
      .update(contentsLocal)
      .set({
        status: parsed.status,
        displayStartAt:
          parsed.status === ContentsStatusEnum.ACTIVE ? now : null,
        displayEndAt:
          parsed.status === ContentsStatusEnum.INACTIVE ? now : null,
      })
      .where(eq(contentsLocal.id, parsed.id))
      .returning({
        slug: contentsLocal.slug,
        status: contentsLocal.status,
      });

    // キャッシュの更新
    revalidateTag("all-local-content-list"); // 地域一覧取得用タグのキャッシュを更新
    revalidatePath(`/contents/local/${result.slug}`); // 地域単体ページのキャッシュを更新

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
