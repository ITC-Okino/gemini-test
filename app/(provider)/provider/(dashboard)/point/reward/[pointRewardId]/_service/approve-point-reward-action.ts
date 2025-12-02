"use server";

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db } from "@/db";
import { pointRewards } from "@/db/schema/point";
import {
  PointRewardApplicationStatusEnum,
  PointRewardStatusEnum,
} from "@/db/schema/point.enum";
import { and, eq } from "drizzle-orm";
import { parse } from "valibot";
import { ApprovePointRewardModel } from "./models";

const actionName = "approvePointRewardAction";

/**
 * ポイント交換商品の申請を承認する
 * @param params - パラメータ
 * @param params.pointRewardId - ポイント交換商品ID
 * @param params.merchantId - 加盟店ID
 * @returns 更新結果
 */
export async function approvePointRewardAction(props: {
  merchantId: string;
  pointRewardId: string;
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

    const parsed = parse(ApprovePointRewardModel, props);

    // ポイント交換商品の申請ステータスを承認に更新
    const results = await db
      .update(pointRewards)
      .set({
        applicationStatus: PointRewardApplicationStatusEnum.APPROVED,
        status: PointRewardStatusEnum.ACTIVE, // 承認された場合は公開状態にする
      })
      .where(
        and(
          eq(pointRewards.id, parsed.pointRewardId),
          // 加盟店作成のポイント交換商品のみ
          eq(pointRewards.createdByMerchantId, parsed.merchantId),
          // 申請中の場合のみ
          eq(
            pointRewards.applicationStatus,
            PointRewardApplicationStatusEnum.PENDING,
          ),
        ),
      )
      .returning({
        id: pointRewards.id,
      });

    if (results.length === 0) {
      return {
        ok: false,
        cause: {
          title: errorMessages.UnexpectedError,
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }

    const result = results[0];

    logServerActionSuccess({
      actionName,
      user,
      data: result,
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
