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
import { and, eq } from "drizzle-orm";
import { parse } from "valibot";
import type { UpdateOPGiftRewardModelType } from "../../new/_service/create-op-gift-reward-models";
import { UpdateOPGiftRewardModel } from "../../new/_service/create-op-gift-reward-models";

const actionName = "updateOPGiftRewardAction";

/**
 * [概要]
 * OPギフト商品を更新する
 */
export async function updateOPGiftRewardAction(props: {
  data: UpdateOPGiftRewardModelType;
}): Promise<
  | { ok: true; data?: { name: string } }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
    // ユーザーの認証チェック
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

    // バリデーション
    const parsed = parse(UpdateOPGiftRewardModel, props.data);

    // レコードの存在とカテゴリを確認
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

    // OPギフト商品更新
    // 画像が指定されていない場合は更新しない（既存の画像を保持）
    const updateData: {
      name?: string;
      image?: string;
      requiredPoint?: number;
      rewardEndAt?: Date;
      updatedAt: Date;
    } = {
      name: parsed.name,
      requiredPoint: parsed.requiredPoint,
      rewardEndAt: parsed.rewardEndAt,
      updatedAt: new Date(),
    };

    // 画像が明示的に指定された場合のみ更新
    if (parsed.image !== undefined) {
      updateData.image = parsed.image;
    }

    const [result] = await db
      .update(pointRewards)
      .set(updateData)
      .where(
        and(
          eq(pointRewards.id, parsed.id),
          eq(pointRewards.category, "OP_GIFT"),
        ),
      )
      .returning({ name: pointRewards.name });

    if (!result) {
      throw new Error("OPギフト商品の更新に失敗しました");
    }

    logServerActionSuccess({
      actionName,
      user,
      data: result,
    });

    return {
      ok: true,
      data: result,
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
          title: "想定外のエラーが発生しました",
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }
    throw e;
  }
}
