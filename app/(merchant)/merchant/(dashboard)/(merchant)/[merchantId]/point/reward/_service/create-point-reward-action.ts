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

    checkUserAccess("merchant", {
      role: "ADMIN",
      merchantId: props.data.createdByMerchantId,
      user,
    });
    if (user.providerMember) {
      throw new Error("自治体メンバーはポイント交換商品を登録できません。");
    }

    logServerAction({
      actionName,
      params: props,
      user,
    });

    const parsed = parse(CreatePointRewardModel, props.data);

    // 新規追加
    const [result] = await db
      .insert(pointRewards)
      .values({
        name: parsed.name,
        image: parsed.image,
        category: parsed.category as PointRewardCategory,
        requiredPoint: parsed.requiredPoint,
        merchantId: parsed.createdByMerchantId,
        merchantStoreId: parsed.merchantStore?.id,
        limitCount: parsed.limitCount,
        rewardEndAt: DateTime.fromJSDate(parsed.rewardEndAt)
          .endOf("day")
          .toJSDate(),
        validUntil: parsed.validUntil
          ? DateTime.fromJSDate(parsed.validUntil).endOf("day").toJSDate()
          : undefined,
        description: parsed.description,
        notice: parsed.notice,
        applicationStatus: "DRAFT",
        status: ActiveStatusEnum.INACTIVE,
        createdByMerchantId: parsed.createdByMerchantId,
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
