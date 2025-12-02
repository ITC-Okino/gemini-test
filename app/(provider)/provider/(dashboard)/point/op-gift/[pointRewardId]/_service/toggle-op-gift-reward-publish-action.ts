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
import { db, pointRewards } from "@/db";
import { ActiveStatusEnum } from "@/db/schema/user.enum";
import { eq } from "drizzle-orm";
import { parse } from "valibot";
import {
  PublishOPGiftRewardModel,
  type PublishOPGiftRewardModelType,
} from "../../new/_service/create-op-gift-reward-models";

const actionName = "toggleOPGiftRewardPublishAction";

/**
 * OPギフト商品の公開、非公開を切り替える
 */
export async function toggleOPGiftRewardPublishAction(props: {
  data: PublishOPGiftRewardModelType;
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

    const parsed = parse(PublishOPGiftRewardModel, props.data);

    const currentReward = await db
      .select({
        id: pointRewards.id,
        name: pointRewards.name,
        category: pointRewards.category,
      })
      .from(pointRewards)
      .where(eq(pointRewards.id, parsed.id))
      .limit(1)
      .get();

    if (!currentReward) {
      throw new Error("OPギフト商品が見つかりません");
    }

    if (currentReward.category !== "OP_GIFT") {
      throw new Error("このアクションはOP_GIFTカテゴリーにのみ適用できます");
    }

    // 更新
    const [result] = await db
      .update(pointRewards)
      .set({
        status: parsed.published
          ? ActiveStatusEnum.ACTIVE
          : ActiveStatusEnum.INACTIVE,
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
