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
import { db, pointEvents } from "@/db";
import { eq } from "drizzle-orm";
import { parse } from "valibot";
import {
  UpdatePointEventModel,
  type UpdatePointEventModelType,
} from "../_service/models";

const actionName = "updatePointEventAction";

/**
 * ポイントイベントを更新する
 */
export async function updatePointEventAction(props: {
  data: UpdatePointEventModelType;
}): Promise<
  | {
      ok: true;
      data: {
        name: string;
      };
    }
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

    // 入力値の検証
    const parsed = parse(UpdatePointEventModel, props.data);

    // 有効期間の検証
    if (
      parsed.validPeriod &&
      parsed.validPeriod.validFrom > parsed.validPeriod.validTo
    ) {
      return {
        ok: false,
        cause: {
          title: "有効期間が不正です。",
          description: "有効期間の開始日が終了日よりも後になっています。",
        },
      };
    }

    // 更新
    const result = await db
      .update(pointEvents)
      .set({
        name: parsed.name,
        rewardPoint: parsed.rewardPoint,
        pointCategoryId: parsed.pointCategoryId,
        limitPoint: parsed.limitPoint,
        validFrom: parsed.validPeriod?.validFrom
          ? DateTime.fromJSDate(parsed.validPeriod.validFrom)
              .startOf("day")
              .toJSDate()
          : undefined,
        validTo: parsed.validPeriod?.validTo
          ? DateTime.fromJSDate(parsed.validPeriod.validTo)
              .endOf("day")
              .toJSDate()
          : undefined,
        latitude:
          parsed.mapPosition === null ? null : parsed.mapPosition?.latitude,
        longitude:
          parsed.mapPosition === null ? null : parsed.mapPosition?.longitude,
        description:
          parsed.description !== undefined
            ? parsed.description
              ? parsed.description
              : ""
            : undefined,
      })
      .where(eq(pointEvents.id, parsed.id))
      .returning({
        name: pointEvents.name,
      });

    logServerActionSuccess({
      actionName,
      user,
    });
    return {
      ok: true,
      data: {
        name: result[0].name,
      },
    };
  } catch (e) {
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
