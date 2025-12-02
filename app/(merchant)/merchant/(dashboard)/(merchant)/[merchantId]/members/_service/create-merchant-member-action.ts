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
import { db, merchantMembers } from "@/db";
import { parseAsync } from "valibot";
import { checkMerchantMutationAccess } from "../../../../_service/get-merchant-access";
import {
  CreateMerchantMemberModel,
  type CreateMerchantMemberModelType,
} from "./models";

const actionName = "createMerchantMemberAction";

// 戻り値の型
type CreateMerchantMemberReturnDataType = {
  id: string;
  email: string;
};

/**
 * [概要]
 * 加盟店にメンバーを新規登録する
 */
export async function createMerchantMemberAction(props: {
  data: CreateMerchantMemberModelType;
}): Promise<
  | { ok: true; data: CreateMerchantMemberReturnDataType }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
    const user = await checkCurrentUser();

    logServerAction({
      actionName,
      params: props,
      user,
    });

    const merchantId = props.data.merchantId;

    // アクセス権のチェック
    checkMerchantMutationAccess({
      type: "create",
      user,
      merchantId,
    });

    // model のバリデーション
    const parsed = await parseAsync(CreateMerchantMemberModel, props.data);

    // トランザクションを使用して処理を実行
    const result = await db.transaction(async (tx) => {
      // ユーザーの確認
      const user = await upsertUser({
        email: parsed.user.email,
        emailVerified: true,
        tx,
      });

      // メンバー情報の新規追加
      const [merchantMember] = await tx
        .insert(merchantMembers)
        .values({
          merchantId: parsed.merchantId,
          userId: user.id,
          name: parsed.name,
          nameKana: parsed.nameKana,
        })
        .returning({ id: merchantMembers.id });

      return {
        id: merchantMember.id,
        email: user.email,
      };
    });

    // 正常終了
    logServerActionSuccess({
      actionName,
      user,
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
          title: "想定外のエラーが発生しました",
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }
    throw e;
  }
}
