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
import { db, pointRewardShipments } from "@/db";
import { eq } from "drizzle-orm";
import { object, parse, string } from "valibot";

const actionName = "shipPointRewardAction";

// バリデーションスキーマ
const ShipPointRewardModel = object({
  id: string(),
});

/**
 * ポイント交換商品の発送状態を更新する
 */
export async function shipPointRewardAction(props: {
  data: {
    id: string;
  };
}): Promise<
  { ok: true; data?: { id: string } } | { ok: false; cause: ErrorResponseBody }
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

    const parsed = parse(ShipPointRewardModel, props.data);

    // 発送済みに更新
    const [result] = await db
      .update(pointRewardShipments)
      .set({
        shipped: true,
        shippedAt: new Date(),
      })
      .where(eq(pointRewardShipments.id, parsed.id))
      .returning({ id: pointRewardShipments.id });
    if (!result) {
      return {
        ok: false,
        cause: {
          title: "出荷対象のポイント交換商品が見つかりません",
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }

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
