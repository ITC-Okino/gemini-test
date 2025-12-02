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
import { and, eq } from "drizzle-orm";
import { parse } from "valibot";
import {
  UpdatePointEventAfterApprovalModel,
  type UpdatePointEventAfterApprovalModelType,
} from "./model";

const actionName = "updatePointEventAfterApprovalAction";

/**
 * ポイントイベントを更新する（承認後）
 */
export async function updatePointEventAfterApprovalAction(props: {
  data: UpdatePointEventAfterApprovalModelType;
}): Promise<
  | {
      ok: true;
      data: {
        id: string;
      };
    }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
    const user = await checkCurrentUser();

    // ユーザーの権限チェック（加盟店管理者のみ）
    checkUserAccess("merchant", {
      role: "ADMIN",
      merchantId: props.data.merchantId,
      user,
    });
    if (user.providerMember) {
      throw new Error("自治体メンバーはポイントイベントを更新できません。");
    }

    logServerAction({
      actionName,
      params: props,
      user,
    });

    // 入力値の検証
    const {
      id: parsedId,
      merchantId: parsedMerchantId,
      ...parsed
    } = parse(UpdatePointEventAfterApprovalModel, props.data);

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

    // ポイントイベントを更新
    await db
      .update(pointEvents)
      .set({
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
      })
      .where(
        and(
          eq(pointEvents.id, parsedId),
          // 承認後の場合のみ更新可能
          eq(pointEvents.applicationStatus, "APPROVED"),
          // 作成加盟店の場合のみ更新可能
          eq(pointEvents.merchantId, parsedMerchantId),
        ),
      )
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
        id: parsedId,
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
