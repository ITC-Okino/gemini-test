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
import { and, eq, or } from "drizzle-orm";
import { parse } from "valibot";
import {
  UpdatePointEventBeforeApprovalModel,
  type UpdatePointEventBeforeApprovalModelType,
} from "./model";

const actionName = "updatePointEventBeforeApprovalAction";

/**
 * ポイントイベントを更新する（承認前）
 */
export async function updatePointEventBeforeApprovalAction(props: {
  data: UpdatePointEventBeforeApprovalModelType;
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
      merchantStoreIds: parsedMerchantStoreIds,
      ...parsed
    } = parse(UpdatePointEventBeforeApprovalModel, props.data);

    // 対象店舗のデータを整形
    const formattedMerchantStoreIds = Object.entries(
      parsedMerchantStoreIds ?? {},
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

    // トランザクションを使用して、ポイントイベントと店舗の関連を同時に更新
    await db.transaction(async (tx) => {
      if (Object.values(parsed).some((value) => value !== undefined)) {
        // ポイントイベントを更新
        await tx
          .update(pointEvents)
          .set({
            name: parsed.name,
            rewardPoint: parsed.rewardPoint,
            pointCategoryId: parsed.pointCategoryId,
            pointCondition: parsed.pointCondition,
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
              parsed.mapPosition === null
                ? null
                : parsed.mapPosition?.longitude,
            description:
              parsed.description !== undefined
                ? parsed.description
                  ? parsed.description
                  : ""
                : undefined,
          })
          .where(
            and(
              eq(pointEvents.id, parsedId),
              // 承認前または承認拒否の場合のみ更新可能
              or(
                eq(pointEvents.applicationStatus, "DRAFT"),
                eq(pointEvents.applicationStatus, "REJECTED"),
              ),
              // 作成加盟店の場合のみ更新可能
              eq(pointEvents.merchantId, parsedMerchantId),
            ),
          )
          .returning({
            name: pointEvents.name,
          });
      }

      if (parsedMerchantStoreIds) {
        // 既存の関連を削除
        await tx
          .delete(pointEventToMerchantStore)
          .where(eq(pointEventToMerchantStore.pointEventId, parsedId));

        // 新しい関連を追加
        if (formattedMerchantStoreIds.length > 0) {
          await tx
            .insert(pointEventToMerchantStore)
            .values(
              formattedMerchantStoreIds.map((storeId) => ({
                pointEventId: parsedId,
                merchantStoreId: storeId,
              })),
            )
            .returning({
              id: pointEventToMerchantStore.id,
            });
        }
      }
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
