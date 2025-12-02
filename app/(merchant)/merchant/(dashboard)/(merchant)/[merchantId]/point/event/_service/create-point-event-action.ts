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
import { db, pointEventToMerchantStore, pointEvents } from "@/db";
import {
  PointEventApplicationStatusEnum,
  type PointEventPointConditionType,
} from "@/db/schema/point.enum";
import { parse } from "valibot";
import { CreatePointEventModel, type CreatePointEventModelType } from "./model";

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

    checkUserAccess("merchant", {
      role: "ADMIN",
      merchantId: props.data.merchantId,
      user,
    });
    if (user.providerMember) {
      throw new Error("自治体メンバーはポイントイベントを登録できません。");
    }

    logServerAction({
      actionName,
      params: props,
      user,
    });

    const parsed = parse(CreatePointEventModel, props.data);

    // 対象店舗のデータを整形
    const formattedMerchantStoreIds = Object.entries(
      parsed.merchantStoreIds ?? {},
    )
      .filter(([_, isSelected]) => isSelected)
      .map(([merchantStoreId]) => merchantStoreId);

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

    // トランザクションを使用して、ポイントイベントと店舗の関連を同時に登録
    const [result] = await db.transaction(async (tx) => {
      // ポイントイベントを登録
      const [pointEvent] = await tx
        .insert(pointEvents)
        .values({
          name: parsed.name,
          merchantId: parsed.merchantId,
          rewardPoint: parsed.rewardPoint,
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
          applicationStatus: PointEventApplicationStatusEnum.DRAFT,
        })
        .returning({ id: pointEvents.id });

      // ポイントイベントに店舗を関連付ける
      if (formattedMerchantStoreIds.length > 0) {
        await tx.insert(pointEventToMerchantStore).values(
          formattedMerchantStoreIds.map((storeId) => ({
            pointEventId: pointEvent.id,
            merchantStoreId: storeId,
          })),
        );
      }

      return [pointEvent];
    });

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
