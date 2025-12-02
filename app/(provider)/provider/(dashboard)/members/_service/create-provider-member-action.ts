"use server";

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { upsertUser } from "@/core/lib/auth/user/upsert";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db, providerMembers } from "@/db";
import { parseAsync } from "valibot";
import {
  CreateProviderMemberModel,
  type CreateProviderMemberModelType,
} from "./models";

const actionName = "createProviderMemberAction";

// 戻り値の型
type CreateProviderMemberReturnDataType = {
  id: string;
  email: string;
};

/**
 * [概要]
 * 新しい自治体メンバーを作成する
 */
export async function createProviderMemberAction(props: {
  data: CreateProviderMemberModelType;
}): Promise<
  | { ok: true; data: CreateProviderMemberReturnDataType }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
    const user = await checkCurrentUser();

    logServerAction({
      actionName,
      params: props,
      user,
    });

    // ユーザーの権限チェック（運営会社の管理者 or 自治体の管理者のみ）
    checkUserAccess("provider", {
      role: "ADMIN",
      user,
    });

    // modelのバリデーション
    const parsed = await parseAsync(CreateProviderMemberModel, props.data);

    // トランザクション開始
    const result = await db.transaction(async (tx) => {
      // 新規ユーザー作成または既存ユーザーを取得
      const newUser = await upsertUser({
        email: parsed.user.email,
        emailVerified: true,
        tx,
      });

      // 新規自治体メンバー作成
      const [newProviderMember] = await tx
        .insert(providerMembers)
        .values({
          userId: newUser.id,
          name: parsed.name,
          nameKana: parsed.nameKana,
          role: parsed.role,
        })
        .returning({
          id: providerMembers.id,
        });

      return {
        id: newProviderMember.id,
        email: newUser.email,
      };
    });

    // 正常終了
    logServerActionSuccess({
      actionName,
      user: user,
      data: result,
    });

    return {
      ok: true,
      data: result,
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
