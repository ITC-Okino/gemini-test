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
import { db, payments, pointRewardUsage, pointRewards } from "@/db";
import { PaymentStatusEnum, PaymentTypeEnum } from "@/db/schema/payment.enum";
import { PointRewardCategoryEnum } from "@/db/schema/point.enum";
import { and, desc, eq, inArray } from "drizzle-orm";

/**
 * CSV出力用に全ポイント交換商品利用履歴データを取得する内部関数
 * フィルター条件なし、ページングなしで全データを返す
 * 成功ステータス、利用済みのデータのみを対象とする
 */
async function listPointRewardUsageHistoriesForCsv(merchantId: string) {
  // 全データ取得（成功ステータス、利用済みのデータのみ）
  const data = await db
    .select({
      id: payments.id,
      paymentOrderId: payments.paymentOrderId,
      name: pointRewards.name,
      requiredPoint: pointRewards.requiredPoint,
      pointRewardUsage: {
        usedAt: pointRewardUsage.usedAt,
        merchantStoreName: pointRewardUsage.merchantStoreName,
      },
    })
    .from(payments)
    .innerJoin(pointRewards, eq(payments.pointRewardId, pointRewards.id))
    .innerJoin(
      pointRewardUsage,
      eq(payments.pointRewardUsageId, pointRewardUsage.id),
    )
    .where(
      and(
        // 加盟店IDで絞り込み
        eq(payments.merchantId, merchantId),
        // 決済種別がポイント交換商品交換時のもの
        eq(payments.type, PaymentTypeEnum.POINT_REWARD),
        // ステータスが成功のもののみ
        eq(payments.status, PaymentStatusEnum.SUCCESS),
        // クーポンまたは体験のみ
        inArray(pointRewards.category, [
          PointRewardCategoryEnum.COUPON,
          PointRewardCategoryEnum.EXPERIENCE,
        ]),
        // ポイント交換利用履歴が利用済みのもの
        eq(pointRewardUsage.used, true),
      ),
    )
    .orderBy(desc(pointRewardUsage.usedAt));

  return data;
}

export type ListPointRewardUsageHistoriesForCsvType = Awaited<
  ReturnType<typeof listPointRewardUsageHistoriesForCsv>
>;

const actionName = "listPointRewardUsageHistoriesForCsvAction";

/**
 * CSV出力用にポイント交換商品利用履歴データを取得するサーバーアクション
 * フィルター条件なし、ページングなしで全データを返す
 * 成功ステータス、利用済みのデータのみを対象とする
 */
export async function listPointRewardUsageHistoriesForCsvAction(
  merchantId: string,
): Promise<
  | { ok: true; data: ListPointRewardUsageHistoriesForCsvType }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
    // ログインチェック
    const user = await checkCurrentUser();
    checkUserAccess("merchant", {
      role: "ADMIN",
      user,
      merchantId,
    });

    logServerAction({
      actionName,
      params: { merchantId },
      user,
    });

    // データ取得
    const data = await listPointRewardUsageHistoriesForCsv(merchantId);

    // 正常終了
    logServerActionSuccess({
      actionName,
      user,
      data: { count: data.length },
    });

    return { ok: true, data };
  } catch (e) {
    // 想定外のエラーが発生したとき
    if (e instanceof Error) {
      logServerActionError({
        actionName,
        error: e,
      });
      return {
        ok: false,
        cause: {
          title: "ポイント交換商品利用履歴データの取得に失敗しました",
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }
    throw e;
  }
}
