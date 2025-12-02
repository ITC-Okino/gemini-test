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
import type { PointRewardCategory } from "@/db/schema/point.enum";
import { ActiveStatusEnum } from "@/db/schema/user.enum";
import { parse } from "valibot";
import {
  CreatePointRewardModel,
  type CreatePointRewardModelType,
} from "./models";

const actionName = "createPointRewardAction";

/**
 * ポイント交換商品を追加する
 */
export async function createPointRewardAction(props: {
  data: CreatePointRewardModelType;
}): Promise<
  { ok: true; data?: { id: string } } | { ok: false; cause: ErrorResponseBody }
> {
  try {
    const user = await checkCurrentUser();

    // ユーザーの権限チェック（自治体担当者、または、その上位権限を持つユーザーのみ）
    checkUserAccess("provider", {
      role: "ADMIN",
      user,
    });

    logServerAction({
      actionName,
      params: props,
      user,
    });

    const parsed = parse(CreatePointRewardModel, props.data);

    // カテゴリがクーポンまたは体験の場合、加盟店IDは必須
    if (
      (parsed.category === "COUPON" || parsed.category === "EXPERIENCE") &&
      !parsed.merchant?.merchant?.id
    ) {
      return {
        ok: false,
        cause: {
          title: "加盟店IDは必須です",
          description: "クーポンまたは体験の場合は加盟店IDを指定してください",
        },
      };
    }

    // 新規追加
    const [result] = await db
      .insert(pointRewards)
      .values({
        name: parsed.name,
        providerDivisionId: parsed.providerDivision?.id,
        image: parsed.image,
        category: parsed.category as PointRewardCategory,
        requiredPoint: parsed.requiredPoint,
        merchantId:
          parsed.category === "COUPON" || parsed.category === "EXPERIENCE"
            ? parsed.merchant?.merchant?.id
            : undefined, // クーポン・体験の場合は必須、それ以外はなし
        merchantStoreId:
          (parsed.category === "COUPON" || parsed.category === "EXPERIENCE") &&
          parsed.merchant?.merchant?.id
            ? parsed.merchant?.merchantStore?.id
            : undefined, // クーポン・体験の場合は任意、それ以外はなし
        limitCount: parsed.limitCount,
        rewardEndAt: DateTime.fromJSDate(parsed.rewardEndAt)
          .endOf("day")
          .toJSDate(),
        validUntil: parsed.validUntil
          ? DateTime.fromJSDate(parsed.validUntil).endOf("day").toJSDate()
          : undefined,
        description: parsed.description,
        notice: parsed.notice,
        status: ActiveStatusEnum.INACTIVE,
      })
      .returning({ id: pointRewards.id });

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
