"use server";

import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { db, pointEvents } from "@/db";
import { eq } from "drizzle-orm";
import { isNil } from "es-toolkit";

const actionName = "isRequiredLocationPointEventAction";

/**
 * ポイントイベントの位置情報必須チェック結果
 */
export interface IsRequiredLocationPointEventActionResult {
  /** 位置情報が必要かどうか */
  isRequired: boolean;
}

/**
 * ポイントイベントが位置情報を必要とするかを確認するアクション
 */
export async function isRequiredLocationPointEventAction(props: {
  pointEventId: string;
}): Promise<
  | { ok: true; data: IsRequiredLocationPointEventActionResult }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
    // 実行をログに記録する
    logServerAction({
      actionName,
      params: props,
    });

    // ポイントイベントの取得
    const pointEvent = await db
      .select({
        latitude: pointEvents.latitude,
        longitude: pointEvents.longitude,
      })
      .from(pointEvents)
      .where(eq(pointEvents.id, props.pointEventId))
      .get();

    // イベントが存在しない場合はエラーを返す
    if (!pointEvent) {
      return {
        ok: false,
        cause: {
          title: "ポイントが受け取れませんでした",
          description: "無効なイベント、または無効なURLです",
        },
      };
    }

    // レスポンスを作成する
    const data: IsRequiredLocationPointEventActionResult = {
      // 緯度・経度のどちらかが設定されている場合は位置情報が必要
      isRequired: !isNil(pointEvent.latitude) && !isNil(pointEvent.longitude),
    };

    // 成功をログに記録する
    logServerActionSuccess({
      actionName,
      data: { data },
    });

    return { ok: true, data };

    // ↓ エラーが発生した場合
  } catch (error) {
    if (error instanceof Error) {
      // エラーをログに記録する
      logServerActionError({
        actionName,
        error,
      });

      return {
        ok: false,
        cause: {
          title: error.message || errorMessages.UnexpectedError,
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }

    throw error;
  }
}
