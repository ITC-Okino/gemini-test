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
import {
  PointEventApplicationStatusEnum,
  type PointEventApplicationStatusType,
} from "@/db/schema/point.enum";
import { and, eq } from "drizzle-orm";
import { parse } from "valibot";
import { ApprovePointEventModel } from "./models";

const actionName = "updatePointEventToApprovalStatusAction";

/**
 * ポイントイベントの申請ステータスを承認または却下に更新する
 * @param params - パラメータ
 * @param params.pointEventId - ポイントイベントID
 * @param params.applicationStatus - 承認ステータス
 * @returns 更新結果
 */
export async function updatePointEventToApprovalStatusAction(props: {
  merchantId: string;
  pointEventId: string;
  applicationStatus: Exclude<
    PointEventApplicationStatusType,
    "DRAFT" | "PENDING"
  >;
}) {
  try {
    const user = await checkCurrentUser();

    // ユーザーの権限チェック（自治体管理者のみ）
    checkUserAccess("provider", {
      role: "ADMIN",
      user,
    });

    logServerAction({
      actionName,
      params: props,
      user,
    });

    const parsed = parse(ApprovePointEventModel, props);

    // ポイントイベントの申請ステータスを更新
    const [result] = await db
      .update(pointEvents)
      .set({
        applicationStatus: props.applicationStatus,
      })
      .where(
        and(
          eq(pointEvents.id, parsed.pointEventId),

          // 申請中の場合のみ
          eq(
            pointEvents.applicationStatus,
            PointEventApplicationStatusEnum.PENDING,
          ),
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
