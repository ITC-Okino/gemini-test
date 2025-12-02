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
import { db, pointRewardOPGiftAlerts } from "@/db";
import { eq } from "drizzle-orm";
import { parse } from "valibot";
import {
  SetOPGiftCardStockAlertModel,
  type SetOPGiftCardStockAlertModelType,
} from "./models";

const actionName = "setOPGiftCardStockAlertAction";

/**
 * [概要]
 * OPギフトコード在庫アラート設定を更新する（商品ごと）
 */
export async function setOPGiftCardStockAlertAction(props: {
  data: SetOPGiftCardStockAlertModelType;
}): Promise<
  | {
      ok: true;
      data: {
        name: string;
      };
    }
  | {
      ok: false;
      cause: ErrorResponseBody;
    }
> {
  try {
    const parsed = parse(SetOPGiftCardStockAlertModel, props.data);
    const user = await checkCurrentUser();
    // アクセス権限をチェック
    await checkUserAccess("provider", {
      user,
      role: "ADMIN",
    });
    logServerAction({
      actionName,
      params: props,
      user,
    });

    // 商品のアラート閾値を upsert（pointRewardOPGiftAlertsテーブル）
    const existingAlert = await db
      .select({ id: pointRewardOPGiftAlerts.id })
      .from(pointRewardOPGiftAlerts)
      .where(eq(pointRewardOPGiftAlerts.pointRewardId, parsed.pointRewardId))
      .get();

    if (existingAlert) {
      // 既存レコードを更新
      await db
        .update(pointRewardOPGiftAlerts)
        .set({
          alertThreshold: parsed.alertThreshold,
          updatedAt: new Date(),
        })
        .where(eq(pointRewardOPGiftAlerts.pointRewardId, parsed.pointRewardId));
    } else {
      // 新規レコードを作成
      await db.insert(pointRewardOPGiftAlerts).values({
        pointRewardId: parsed.pointRewardId,
        alertThreshold: parsed.alertThreshold,
      });
    }

    // 正常終了
    logServerActionSuccess({
      actionName,
      user,
      data: { pointRewardId: parsed.pointRewardId },
    });
    return {
      ok: true,
      data: {
        name: "残りギフトコード数のアラート設定",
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
