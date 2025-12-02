"use server";

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
} from "@/core/lib/logger/log-server-action";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db } from "@/db";
import { pointEvents } from "@/db/schema/point";
import { PointEventApplicationStatusEnum } from "@/db/schema/point.enum";
import { and, eq, or } from "drizzle-orm";
import { parse } from "valibot";
import { ApplyPointEventModel } from "../../_service/model";

const actionName = "updatePointEventToApplicationStatusAction";

/**
 * ポイントイベントの申請ステータスを申請に更新する
 * @param params - パラメータ
 * @param params.pointEventId - ポイントイベントID
 * @returns 更新結果
 */
export async function updatePointEventToApplicationStatusAction(props: {
  merchantId: string;
  pointEventId: string;
}) {
  try {
    const user = await checkCurrentUser();

    // ユーザーの権限チェック（加盟店管理者のみ）
    checkUserAccess("merchant", {
      role: "ADMIN",
      merchantId: props.merchantId,
      user,
    });
    if (user.providerMember) {
      throw new Error(
        "自治体メンバーはポイントイベントの申請ステータスを更新できません。",
      );
    }

    logServerAction({
      actionName,
      params: props,
      user,
    });

    const parsed = parse(ApplyPointEventModel, { id: props.pointEventId });

    // ポイントイベントの申請ステータスを更新
    const [result] = await db
      .update(pointEvents)
      .set({
        applicationStatus: PointEventApplicationStatusEnum.PENDING,
      })
      .where(
        and(
          eq(pointEvents.id, parsed.id),

          // 下書きまたは却下された場合のみ
          or(
            eq(
              pointEvents.applicationStatus,
              PointEventApplicationStatusEnum.REJECTED,
            ),
            eq(
              pointEvents.applicationStatus,
              PointEventApplicationStatusEnum.DRAFT,
            ),
          ),

          // 申請者が自分の加盟店の場合のみ
          eq(pointEvents.merchantId, props.merchantId),
        ),
      )
      .returning({
        id: pointEvents.id,
      });

    return {
      ok: true as const,
      data: {
        id: result.id,
      },
    };
  } catch (error) {
    if (error instanceof Error) {
      logServerActionError({
        actionName,
        error: error,
      });
      return {
        ok: false,
        cause: {
          title: errorMessages.UnexpectedError,
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }
    throw error;
  }
}
