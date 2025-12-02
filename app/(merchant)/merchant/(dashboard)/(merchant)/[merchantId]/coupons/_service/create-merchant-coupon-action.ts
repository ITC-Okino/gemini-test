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
import { ActiveStatusEnum } from "@/db/schema/user.enum";
import { parse } from "valibot";
import { checkMerchantMutationAccess } from "../../../../_service/get-merchant-access";
import {
  CreateMerchantCouponModel,
  type CreateMerchantCouponModelType,
} from "./models";

const actionName = "createMerchantCouponAction";

/**
 * 新規クーポンを作成する
 */
export async function createMerchantCouponAction(props: {
  data: CreateMerchantCouponModelType & { merchantId: string };
}): Promise<
  { ok: true; data?: { id: string } } | { ok: false; cause: ErrorResponseBody }
> {
  try {
    // ユーザー認証・権限チェック
    const user = await checkCurrentUser();

    checkMerchantMutationAccess({
      merchantId: props.data.merchantId,
      user,
      type: "create",
    });

    // アクション実行ログ
    logServerAction({
      actionName,
      params: props,
      user,
    });

    // バリデーション
    const parsed = parse(CreateMerchantCouponModel, props.data);

    // クーポンデータの作成
    const [result] = await db
      .insert(merchantCoupons)
      .values({
        name: parsed.name,
        description: parsed.description,
        type: parsed.type as MerchantCouponType,
        discountAmount: parsed.discountAmount,
        terms: parsed.terms,
        notes: parsed.notes,
        // 日付の終わりを取得
        expiresAt: DateTime.fromJSDate(parsed.expiresAt)
          .endOf("day")
          .toJSDate(),
        merchantStoreId: parsed.merchantStoreId,
        merchantId: props.data.merchantId,
        // 初期値は非公開
        status: ActiveStatusEnum.INACTIVE,
      })
      .returning({ id: merchantCoupons.id });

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
