"use server";

import { opGiftConfig } from "@/app/_config/op-gift/config";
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
import { parse } from "valibot";
import type { CreateOPGiftRewardModelType } from "./create-op-gift-reward-models";
import { CreateOPGiftRewardModel } from "./create-op-gift-reward-models";

const actionName = "createOPGiftRewardAction";

/**
 * [概要]
 * 新しいOPギフト商品を作成する
 */
export async function createOPGiftRewardAction(props: {
  data: CreateOPGiftRewardModelType;
}): Promise<
  { ok: true; data?: { id: string } } | { ok: false; cause: ErrorResponseBody }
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
    const parsed = parse(CreateOPGiftRewardModel, props.data);

    // 新規OPギフト商品作成
    const [result] = await db
      .insert(pointRewards)
      .values({
        name: parsed.name,
        category: "OP_GIFT",
        // 画像が指定されている場合はそれを使用、未指定の場合はデフォルト画像
        image: parsed.image || opGiftConfig.defaultImage,
        requiredPoint: parsed.requiredPoint,
        rewardEndAt: parsed.rewardEndAt,
        description: "", // OPギフトの場合は固定値を使うため空文字
        status: "INACTIVE", // 初期は非公開（ギフトコード未登録のため）
      })
      .returning({ id: pointRewards.id });

    logServerActionSuccess({
      actionName,
      user,
      data: result,
    });

    return {
      ok: true,
      data: {
        id: result.id,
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
          title: "想定外のエラーが発生しました",
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }
    throw e;
  }
}
