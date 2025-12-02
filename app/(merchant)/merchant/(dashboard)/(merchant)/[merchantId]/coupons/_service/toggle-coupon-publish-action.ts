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
import { db, merchantCoupons } from "@/db";
import { CouponStatusEnum } from "@/db/schema/coupon.enum";
import { and, eq } from "drizzle-orm";

const actionName = "toggleCouponPublishAction";

/**
 * クーポンの公開/非公開状態を切り替える
 */
export async function toggleCouponPublishAction(props: {
  merchantId: string;
  merchantCouponId: string;
}): Promise<
  | { ok: true; data?: { status: string } }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
    // ユーザー認証・権限チェック
    const user = await checkCurrentUser();
    checkUserAccess("merchant", {
      role: "ADMIN",
      user,
      merchantId: props.merchantId,
    });

    // アクション実行ログ
    logServerAction({
      actionName,
      params: props,
      user,
    });

    // 現在のクーポン状態を取得
    const [coupon] = await db
      .select({
        status: merchantCoupons.status,
      })
      .from(merchantCoupons)
      .where(
        and(
          eq(merchantCoupons.id, props.merchantCouponId),
          eq(merchantCoupons.merchantId, props.merchantId),
        ),
      );

    if (!coupon) {
      return {
        ok: false,
        cause: {
          title: "クーポンが見つかりません",
          description: errorMessages.NotFoundError,
        },
      };
    }

    // 新しいステータスを決定（ACTIVE ⇔ INACTIVE）
    const newStatus =
      coupon.status === CouponStatusEnum.ACTIVE
        ? CouponStatusEnum.INACTIVE
        : CouponStatusEnum.ACTIVE;

    // クーポンステータスの更新
    const [result] = await db
      .update(merchantCoupons)
      .set({
        status: newStatus,
        publishedChangedAt: DateTime.now().toJSDate(),
      })
      .where(
        and(
          eq(merchantCoupons.id, props.merchantCouponId),
          eq(merchantCoupons.merchantId, props.merchantId),
        ),
      )
      .returning({ status: merchantCoupons.status });

    // 成功ログ
    logServerActionSuccess({
      actionName,
      user,
      data: result,
    });
    return { ok: true, data: result };
  } catch (e) {
    if (e instanceof Error) {
      // エラーログ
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
