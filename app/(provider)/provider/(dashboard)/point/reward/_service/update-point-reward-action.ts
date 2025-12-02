"use server";

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { DateTime } from "@/core/lib/date";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db, pointRewards } from "@/db";
import { eq } from "drizzle-orm";
import { parse } from "valibot";
import {
  UpdatePointRewardModel,
  type UpdatePointRewardModelType,
} from "./models";
const actionName = "updatePointRewardAction";

/**
 * ポイント交換商品を更新する
 */
export async function updatePointRewardAction(props: {
  data: UpdatePointRewardModelType;
}): Promise<
  | { ok: true; data?: { name: string } }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
    const user = await checkCurrentUser();

    // ユーザーの権限チェック（自治体管理者、または、その上位権限を持つユーザーのみ）
    checkUserAccess("provider", {
      role: "ADMIN",
      user,
    });

    logServerAction({
      actionName,
      params: props,
      user,
    });

    const parsed = parse(UpdatePointRewardModel, props.data);

    // 更新
    const [result] = await db
      .update(pointRewards)
      .set({
        name: parsed.name,
        image: parsed.image,
        requiredPoint: parsed.requiredPoint,
        limitCount: parsed.limitCount,
        rewardEndAt: parsed.rewardEndAt
          ? DateTime.fromJSDate(parsed.rewardEndAt).endOf("day").toJSDate()
          : undefined,
        validUntil:
          parsed.validUntil !== undefined
            ? parsed.validUntil
              ? DateTime.fromJSDate(parsed.validUntil).endOf("day").toJSDate()
              : null // nullの場合: 未指定に更新
            : undefined, // undefinedの場合: 更新しない
        description: parsed.description,
        notice: parsed.notice,
      })
      .where(eq(pointRewards.id, parsed.id))
      .returning({ name: pointRewards.name });

    logServerActionSuccess({
      actionName,
      user,
      data: result,
    });
    return { ok: true, data: result };
  } catch (e) {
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
