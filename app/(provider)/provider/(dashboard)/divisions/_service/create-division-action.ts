"use server";

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
} from "@/core/lib/logger/log-server-action";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db, providerDivisions } from "@/db";
import { parseAsync } from "valibot";
import {
  CreateProviderDivisionModel,
  type CreateProviderDivisionModelType,
} from "./model";

const actionName = "createProviderDivisionAction";

// 戻り値の型
type CreateProviderDivisionReturnDataType = {
  id: string;
};

/**
 * [概要]
 * 新しい自治体部門を作成する
 */
export async function createProviderDivisionAction(props: {
  data: CreateProviderDivisionModelType;
}): Promise<
  | { ok: true; data: CreateProviderDivisionReturnDataType }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
    // ユーザーの認証チェック
    const user = await checkCurrentUser();

    // ユーザーの権限チェック（自治体担当者、または、その上位権限を持つユーザーのみ）
    checkUserAccess("provider", {
      role: "ADMIN",
      user,
    });

    logServerAction({
      actionName,
      params: props,
      user,
    });

    // modelのバリデーション
    const parsed = await parseAsync(CreateProviderDivisionModel, props.data);

    // 新規部門作成
    const [result] = await db
      .insert(providerDivisions)
      .values({
        customId: parsed.customId,
        name: parsed.name,
        signature: parsed.signature?.content,
      })
      .returning({
        id: providerDivisions.id,
      });

    return {
      ok: true,
      data: {
        id: result.id,
      },
    };

    // ↓ 想定外のエラーが発生したときの処理
  } catch (e) {
    if (e instanceof Error) {
      logServerActionError({
        actionName,
        error: e,
      });
      return {
        ok: false,
        cause: {
          title: "部門の作成に失敗しました",
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }

    // その他のエラー
    throw e;
  }
}
