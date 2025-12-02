"use server";

import { checkMerchantMutationAccess } from "@/app/(merchant)/merchant/(dashboard)/_service/get-merchant-access";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { db } from "@/db";
import { merchantMembers } from "@/db";
import type { ActiveStatus } from "@/db";
import { and, eq } from "drizzle-orm";
import { parse } from "valibot";
import {
  ChangeMerchantMemberActiveModel,
  type ChangeMerchantMemberActiveModelType,
} from "./model";

const actionName = "changeMerchantMemberActiveAction";

/**
 * [概要]
 * 加盟店メンバーのアクティブ状態を変更する
 */
export async function changeMerchantMemberActiveAction(props: {
  data: ChangeMerchantMemberActiveModelType;
}): Promise<
  | { ok: true; data?: { status: ActiveStatus } }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
    const merchantId = props.data.merchantId;

    const user = await checkCurrentUser();

    logServerAction({
      actionName,
      params: props,
      user,
    });

    // ユーザーの権限チェック
    checkMerchantMutationAccess({
      merchantId,
      user,
      type: "edit",
    });

    const parsed = parse(ChangeMerchantMemberActiveModel, props.data);

    // ステータスの更新
    const [result] = await db
      .update(merchantMembers)
      .set({
        status: parsed.status,
      })
      .where(
        and(
          eq(merchantMembers.id, parsed.id),
          eq(merchantMembers.merchantId, parsed.merchantId),
        ),
      )
      .returning({
        status: merchantMembers.status,
      });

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
          title: "想定外のエラーが発生しました",
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }
    throw e;
  }
}
