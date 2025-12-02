"use server";

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { db, merchants } from "@/db";
import type { ActiveStatus } from "@/db";
import { and, eq } from "drizzle-orm";
import { parse } from "valibot";
import { checkMerchantMutationAccess } from "./get-merchant-access";
import {
  ToggleMerchantStatusModel,
  type ToggleMerchantStatusModelType,
} from "./models";

const actionName = "toggleMerchantStatusAction";

/**
 * [概要]
 * 加盟店店舗のステータスを変更する
 */
export async function toggleMerchantStatusAction(props: {
  data: ToggleMerchantStatusModelType;
}): Promise<
  | {
      ok: true;
      data?: {
        status: ActiveStatus;
      };
    }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
    // ユーザーの認証チェック
    const user = await checkCurrentUser();

    // ユーザーの権限チェック
    checkMerchantMutationAccess({
      user,
      merchantId: props.data.id,
      type: "toggleMerchantStatus",
    });

    logServerAction({
      actionName,
      params: props,
      user,
    });

    const parsed = parse(ToggleMerchantStatusModel, props.data);

    // ステータスの更新
    const [result] = await db
      .update(merchants)
      .set({
        status: parsed.status,
      })
      .where(and(eq(merchants.id, parsed.id)))
      .returning({
        status: merchants.status,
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
