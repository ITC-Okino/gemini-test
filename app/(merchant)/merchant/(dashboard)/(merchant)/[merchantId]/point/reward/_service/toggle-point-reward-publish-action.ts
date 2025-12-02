"use server";

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db, merchants, pointRewards } from "@/db";
import { ActiveStatusEnum } from "@/db/schema/user.enum";
import { and, eq } from "drizzle-orm";
import { parse } from "valibot";
import {
  PublishPointRewardModel,
  type PublishPointRewardModelType,
} from "./models";

const actionName = "togglePointRewardPublishAction";

/**
 * ポイント交換商品の公開、非公開を切り替える
 */
export async function togglePointRewardPublishAction(props: {
  data: PublishPointRewardModelType;
}): Promise<
  | { ok: true; data?: { name: string } }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
    const user = await checkCurrentUser();

    // ユーザーの権限チェック（自治体管理者、または、その上位権限を持つユーザーのみ）
    checkUserAccess("merchant", {
      role: "ADMIN",
      merchantId: props.data.merchantId,
      user,
    });

    if (user.providerMember?.role === "MEMBER") {
      throw new Error("自治体担当者は公開状態を変更できません");
    }

    logServerAction({
      actionName,
      params: props,
      user,
    });

    const parsed = parse(PublishPointRewardModel, props.data);

    const currentReward = await db
      .select({
        category: pointRewards.category,
        merchant: {
          status: merchants.status,
        },
      })
      .from(pointRewards)
      .leftJoin(merchants, eq(pointRewards.merchantId, merchants.id))
      .where(eq(pointRewards.id, parsed.id))
      .limit(1)
      .get();

    if (!currentReward) {
      throw new Error("ポイント交換商品が見つかりません");
    }

    if (
      currentReward.merchant?.status === ActiveStatusEnum.INACTIVE &&
      (currentReward.category === "COUPON" ||
        currentReward.category === "EXPERIENCE")
    ) {
      throw new Error(
        "交換種別がクーポンまたは体験の場合、対象加盟店のステータスは有効である必要があります",
      );
    }

    // 更新
    const [result] = await db
      .update(pointRewards)
      .set({
        status: parsed.published
          ? ActiveStatusEnum.ACTIVE
          : ActiveStatusEnum.INACTIVE,
      })
      .where(
        and(
          eq(pointRewards.id, parsed.id),
          eq(pointRewards.merchantId, parsed.merchantId),
          eq(pointRewards.createdByMerchantId, parsed.merchantId),
          eq(pointRewards.applicationStatus, "APPROVED"),
        ),
      )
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
