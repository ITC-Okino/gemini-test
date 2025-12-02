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
import { db } from "@/db";
import { merchantStores } from "@/db";
import type { ActiveStatus } from "@/db";
import { and, eq } from "drizzle-orm";
import { parse } from "valibot";
import {
  ToggleMerchantStoreStatusModel,
  type ToggleMerchantStoreStatusModelType,
} from "./models";

const actionName = "toggleMerchantStoreStatusAction";

/**
 * [概要]
 * 加盟店店舗のステータスを変更する
 */
export async function toggleMerchantStoreStatusAction(props: {
  data: ToggleMerchantStoreStatusModelType;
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
    const merchantId = props.data.merchantId;

    // ユーザーの認証チェック
    const user = await checkCurrentUser();

    // ユーザーの権限チェック（加盟店の管理者のみ）
    checkUserAccess("merchant", {
      role: "ADMIN",
      user,
      merchantId,
    });

    logServerAction({
      actionName,
      params: props,
      user,
    });

    const parsed = parse(ToggleMerchantStoreStatusModel, props.data);

    // ステータスの更新
    const [result] = await db
      .update(merchantStores)
      .set({
        status: parsed.status,
      })
      .where(
        and(
          eq(merchantStores.id, parsed.id),
          eq(merchantStores.merchantId, merchantId),
        ),
      )
      .returning({
        status: merchantStores.status,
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
