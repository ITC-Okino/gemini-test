"use server";

import { checkUserWithAccount } from "@/app/(user)/_service/provider/check-user-with-account.ts";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { logger } from "@/core/lib/logger";
import { db, merchantStores, merchants, payments, pointRewards } from "@/db";
import {
  ActiveStatusEnum,
  PaymentStatusEnum,
  PaymentTypeEnum,
} from "@/db/enum";
import { PointRewardCategoryEnum } from "@/db/schema/point.enum";
import { and, eq, or } from "drizzle-orm";

/**
 * [概要]
 * paymentOrderIdに関連する店舗・加盟店の有効性をチェックする
 *
 * @param paymentOrderId - 決済注文ID
 * @returns 有効性チェック結果
 */
export async function checkStoreAndMerchantValidityAction(
  paymentOrderId: string,
): Promise<
  | {
      ok: true;
      isValid: boolean;
    }
  | {
      ok: false;
      cause: ErrorResponseBody;
    }
> {
  try {
    // ユーザーチェック・取得
    const user = await checkUserWithAccount();

    // 決済情報から店舗・加盟店の情報を取得
    const paymentInfo = await db
      .select({
        merchant: {
          id: merchants.id,
          status: merchants.status,
        },
        store: {
          id: merchantStores.id,
          status: merchantStores.status,
          published: merchantStores.published,
        },
      })
      .from(payments)
      .innerJoin(pointRewards, eq(payments.pointRewardId, pointRewards.id))
      .innerJoin(merchants, eq(pointRewards.merchantId, merchants.id))
      .leftJoin(
        merchantStores,
        eq(pointRewards.merchantStoreId, merchantStores.id),
      )
      .where(
        and(
          // 決済IDと一致する決済情報を取得
          eq(payments.paymentOrderId, paymentOrderId),

          // ユーザーIDと一致する決済情報を取得
          eq(payments.userAccountId, user.userAccount.id),

          // 決済情報のステータスが成功している決済情報を取得
          eq(payments.status, PaymentStatusEnum.SUCCESS),

          // ポイント交換の決済情報を取得
          eq(payments.type, PaymentTypeEnum.POINT_REWARD),

          // ポイント商品の種別がクーポンかサービス体験の場合のみ取得
          or(
            eq(pointRewards.category, PointRewardCategoryEnum.COUPON),
            eq(pointRewards.category, PointRewardCategoryEnum.EXPERIENCE),
          ),
        ),
      )
      .limit(1)
      .get();

    if (!paymentInfo) {
      return {
        ok: true,
        isValid: false,
      };
    }

    // 加盟店の有効性チェック
    if (paymentInfo.merchant.status !== ActiveStatusEnum.ACTIVE) {
      return {
        ok: true,
        isValid: false,
      };
    }

    // 店舗の有効性チェック（利用可能店舗の指定がある場合のみ）
    if (
      paymentInfo.store &&
      (paymentInfo.store.status !== ActiveStatusEnum.ACTIVE ||
        !paymentInfo.store.published)
    ) {
      return {
        ok: true,
        isValid: false,
      };
    }

    return {
      ok: true,
      isValid: true,
    };
  } catch (error) {
    const message = "店舗・加盟店の有効性チェックに失敗しました";
    logger.error(message, {}, error as Error);
    return {
      ok: false,
      cause: {
        title: message,
      },
    };
  }
}

// 戻り値の型
export type CheckStoreAndMerchantValidityResult = Awaited<
  ReturnType<typeof checkStoreAndMerchantValidityAction>
>;
