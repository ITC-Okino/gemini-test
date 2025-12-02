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
import {
  db,
  merchantCoupons,
  merchantStoreMembers,
  merchantStores,
  payments,
  pointEventToMerchantStore,
  pointRewards,
} from "@/db";
import { and, eq, isNull } from "drizzle-orm";

const actionName = "deleteMerchantStoreAction";

/**
 * 加盟店店舗を削除する
 *
 * [詳細]
 * 店舗に関連するデータが存在しない場合のみ削除可能
 *
 * [注意]
 * - where句の条件は、以下のファイルでのwhere句と相関関係があります。
 * - 片方を変更する場合は、もう片方への影響も確認してください。
 * @see {@link app/(merchant)/merchant/(dashboard)/(merchant)/[merchantId]/stores/_service/check-merchant-store-related-data.ts}
 */
export async function deleteMerchantStoreAction(props: {
  data: {
    id: string;
    merchantId: string;
  };
}): Promise<{ ok: true } | { ok: false; cause: ErrorResponseBody }> {
  try {
    const user = await checkCurrentUser();
    // ユーザーの権限チェック（加盟店の管理者以上の権限のみ）
    checkUserAccess("merchant", {
      role: "ADMIN",
      user,
      merchantId: props.data.merchantId,
    });

    logServerAction({
      actionName,
      params: props,
      user,
    });

    await db.transaction(async (trx) => {
      // 店舗に関連するデータが存在するか確認
      const store = await db
        .select({
          id: merchantStores.id,
        })
        .from(merchantStores)
        .leftJoin(payments, eq(payments.merchantStoreId, merchantStores.id))
        .leftJoin(
          merchantCoupons,
          eq(merchantCoupons.merchantStoreId, merchantStores.id),
        )
        .leftJoin(
          pointEventToMerchantStore,
          eq(pointEventToMerchantStore.merchantStoreId, merchantStores.id),
        )
        .leftJoin(
          pointRewards,
          eq(pointRewards.merchantStoreId, merchantStores.id),
        )
        .where(
          and(
            eq(merchantStores.id, props.data.id),
            eq(merchantStores.status, "INACTIVE"), // 店舗が無効化されている
            isNull(payments.merchantStoreId), // 支払い情報が存在しない
            isNull(merchantCoupons.merchantStoreId), // クーポン情報が存在しない
            isNull(pointEventToMerchantStore.merchantStoreId), // ポイントイベントが存在しない
            isNull(pointRewards.merchantStoreId), // ポイント交換商品が存在しない
          ),
        )
        .groupBy(merchantStores.id)
        .limit(1)
        .get();

      if (!store?.id) {
        throw new Error("店舗が見つからないか、関連データが存在します");
      }

      // 店舗アカウント削除
      await trx
        .delete(merchantStoreMembers)
        .where(eq(merchantStoreMembers.merchantStoreId, props.data.id));

      // 店舗削除
      await trx
        .delete(merchantStores)
        .where(eq(merchantStores.id, props.data.id));
    });

    logServerActionSuccess({
      actionName,
      user,
    });

    return { ok: true };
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
