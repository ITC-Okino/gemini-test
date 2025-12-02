"use server";

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { ForbiddenError } from "@/core/lib/exceptions";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import {
  db,
  payments,
  pointEventLocations,
  pointEventToMerchantStore,
  pointEvents,
} from "@/db";
import { and, eq, isNull, or } from "drizzle-orm";

const actionName = "deletePointEventAction";

/**
 * [概要]
 * ポイントイベントを削除する
 *
 * [詳細]
 * ポイントイベントに獲得実績が存在しない場合のみ削除可能
 *
 * [注意]
 * where句の条件は、以下のファイルでのwhere句と相関関係があります。
 * 片方を変更する場合は、もう片方への影響も確認してください。
 * @see {@link app/(provider)/provider/(dashboard)/point/event/[pointEventId]/_service/check-point-event-related-data.ts}
 */
export async function deletePointEventAction(props: {
  data: {
    id: string;
  };
  merchantId?: string; // 加盟店アプリでリクエストされた場合は、merchantIdを指定
}): Promise<{ ok: true } | { ok: false; cause: ErrorResponseBody }> {
  try {
    const user = await checkCurrentUser();

    if (props.merchantId) {
      // ユーザーの権限チェック（加盟店管理者、または、その上位権限を持つユーザーのみ）
      checkUserAccess("merchant", {
        role: "ADMIN",
        merchantId: props.merchantId,
        user,
      });
    } else {
      // ユーザーの権限チェック（自治体管理者、または、その上位権限を持つユーザーのみ）
      checkUserAccess("provider", {
        role: "ADMIN",
        user,
      });
    }

    logServerAction({
      actionName,
      params: props,
      user,
    });

    // ポイントイベントに獲得実績が存在しないか確認
    const relatedData = await db
      .select({
        id: payments.id,
      })
      .from(payments)
      .leftJoin(
        pointEventLocations,
        eq(payments.pointEventId, pointEventLocations.pointEventId),
      )
      .where(
        or(
          eq(payments.pointEventId, props.data.id),
          eq(pointEventLocations.pointEventId, props.data.id),
        ),
      );

    if (relatedData.length > 0) {
      throw new Error("ポイントイベントに獲得実績が存在します");
    }

    // トランザクション開始
    await db.transaction(async (tx) => {
      // 関連するポイントイベントと店舗の関連レコードを削除
      await tx
        .delete(pointEventToMerchantStore)
        .where(eq(pointEventToMerchantStore.pointEventId, props.data.id));

      // ポイントイベントを削除
      const deletedPointEvent = await tx
        .delete(pointEvents)
        .where(
          and(
            eq(pointEvents.id, props.data.id),
            props.merchantId
              ? eq(pointEvents.merchantId, props.merchantId)
              : undefined, // 加盟店がリクエストした場合は、作成加盟店であることを確認
            user.providerMember?.id
              ? isNull(pointEvents.merchantId)
              : undefined, // 自治体管理者がリクエストした場合は、加盟店が作成したポイントイベントでないことを確認
          ),
        )
        .returning({ id: pointEvents.id });

      if (deletedPointEvent.length === 0) {
        throw new Error("ポイントイベントが見つかりません");
      }
    });

    logServerActionSuccess({
      actionName,
      user,
    });

    return { ok: true };
  } catch (e) {
    if (e instanceof ForbiddenError) {
      logServerActionError({
        actionName,
        error: e,
      });
      return {
        ok: false,
        cause: {
          title: e.message,
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }

    if (e instanceof Error) {
      logServerActionError({
        actionName,
        error: e,
      });
      return {
        ok: false,
        cause: {
          title: "ポイントイベントの削除に失敗しました",
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }
    throw e;
  }
}
