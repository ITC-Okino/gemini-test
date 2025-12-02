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
import type { PointEventPointConditionType } from "@/db/schema/point.enum";
import { parse } from "valibot";
import {
  CreatePointEventModel,
  type CreatePointEventModelType,
} from "../_service/models";

const actionName = "createPointEventAction";

/**
 * ポイントイベントを追加する
 */
export async function createPointEventAction(props: {
  data: CreatePointEventModelType;
}): Promise<
  { ok: true; data?: { id: string } } | { ok: false; cause: ErrorResponseBody }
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

    const parsed = parse(CreatePointEventModel, props.data);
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
    // 新規追加
    const [result] = await db
      .insert(pointEvents)
      .values({
        name: parsed.name,
        rewardPoint: parsed.rewardPoint,
        providerDivisionId: parsed.providerDivision?.id,
        pointCategoryId: parsed.pointCategoryId,
        pointCondition: parsed.pointCondition as PointEventPointConditionType,
        limitPoint: parsed.limitPoint,
        validFrom: DateTime.fromJSDate(parsed.validPeriod.validFrom)
          .startOf("day")
          .toJSDate(),
        validTo: DateTime.fromJSDate(parsed.validPeriod.validTo)
          .endOf("day")
          .toJSDate(),
        latitude: parsed.mapPosition.latitude,
        longitude: parsed.mapPosition.longitude,
        description: parsed.description,
      })
      .returning({ id: pointEvents.id });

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
          title: errorMessages.UnexpectedError,
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }
    throw e;
  }
}
