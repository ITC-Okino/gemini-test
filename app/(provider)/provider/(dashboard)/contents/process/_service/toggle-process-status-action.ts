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
import { contentsProcess, db } from "@/db";
import {
  type ContentsStatus,
  ContentsStatusEnum,
} from "@/db/schema/contents.enum";
import { eq } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { parse } from "valibot";
import {
  ToggleProcessStatusModel,
  type ToggleProcessStatusModelType,
} from "./models";

const actionName = "toggleProcessStatusAction";

/**
 * [概要]
 * 手続き情報のステータスを変更する
 */
export async function toggleProcessStatusAction(props: {
  data: ToggleProcessStatusModelType;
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

    const parsed = parse(ToggleProcessStatusModel, props.data);

    // 現在の情報を取得
    const currentProcess = await db
      .select({
        id: contentsProcess.id,
      })
      .from(contentsProcess)
      .where(eq(contentsProcess.id, parsed.id))
      .get();

    if (!currentProcess) {
      return {
        ok: false,
        cause: {
          title: "手続き情報が見つかりません",
          description: "指定された手続き情報が存在しません",
        },
      };
    }

    // ステータスの更新
    const now = new Date();
    const [result] = await db
      .update(contentsProcess)
      .set({
        status: parsed.status,
        displayStartAt:
          parsed.status === ContentsStatusEnum.ACTIVE ? now : null,
        displayEndAt:
          parsed.status === ContentsStatusEnum.INACTIVE ? now : null,
      })
      .where(eq(contentsProcess.id, parsed.id))
      .returning({
        status: contentsProcess.status,
      });

    // キャッシュの更新（単体は頻度が少ないため更新しない）
    revalidateTag("all-process-content-list"); // 手続き一覧取得用タグのキャッシュを更新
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
