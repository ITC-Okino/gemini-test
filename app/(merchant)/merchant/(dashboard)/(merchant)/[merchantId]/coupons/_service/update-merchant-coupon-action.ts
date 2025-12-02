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
import { db, merchantCoupons } from "@/db";
import type { MerchantCouponType } from "@/db/schema/coupon.enum";
import { eq } from "drizzle-orm";
import { parse } from "valibot";
import { checkMerchantMutationAccess } from "../../../../_service/get-merchant-access";
import {
  UpdateMerchantCouponModel,
  type UpdateMerchantCouponModelType,
} from "./models";

const actionName = "updateMerchantCouponAction";

/**
 * クーポン情報を更新する
 */
export async function updateMerchantCouponAction(props: {
  data: UpdateMerchantCouponModelType;
}): Promise<
  | { ok: true; data?: { name: string } }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
    // ユーザー認証
    const user = await checkCurrentUser();

    // クーポンの存在確認と加盟店IDの取得
    const [coupon] = await db
      .select({
        merchantId: merchantCoupons.merchantId,
      })
      .from(merchantCoupons)
      .where(eq(merchantCoupons.id, props.data.id));

    if (!coupon) {
      return {
        ok: false,
        cause: {
          title: "クーポンが見つかりません",
          description: errorMessages.NotFoundError,
        },
      };
    }

    // 権限チェック
    checkMerchantMutationAccess({
      merchantId: coupon.merchantId,
      user,
      type: "edit",
    });

    // アクション実行ログ
    logServerAction({
      actionName,
      params: props,
      user,
    });

    // バリデーション
    const parsed = parse(UpdateMerchantCouponModel, props.data);

    // クーポンデータの更新
    const [result] = await db
      .update(merchantCoupons)
      .set({
        name: parsed.name,
        description: parsed.description,
        type: parsed.type as MerchantCouponType,
        discountAmount: parsed.discountAmount,
        terms: parsed.terms,
        notes: parsed.notes,
        // 日付の終わりを取得
        expiresAt: parsed.expiresAt
          ? DateTime.fromJSDate(parsed.expiresAt).endOf("day").toJSDate()
          : undefined,
        merchantStoreId: parsed.merchantStoreId,
        publishedChangedAt: DateTime.now().toJSDate(),
      })
      .where(eq(merchantCoupons.id, parsed.id))
      .returning({ name: merchantCoupons.name });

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
