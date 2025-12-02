"use server";

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { ForbiddenError } from "@/core/lib/exceptions";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import {
  bankAccounts,
  db,
  merchantCoupons,
  merchantMembers,
  merchantStores,
  merchants,
  payments,
  pointRewards,
} from "@/db";
import { and, eq, isNull } from "drizzle-orm";

const actionName = "deleteMerchantAction";

/**
 * [概要]
 * 加盟店を削除する
 *
 * [詳細]
 * 加盟店に関連するデータが存在しない場合のみ削除可能
 * また、加盟店が無効化されている場合のみ削除可能
 *
 * [注意]
 * - where句の条件は、以下のファイルでのwhere句と相関関係があります。
 * - 片方を変更する場合は、もう片方への影響も確認してください。
 * @see {@link app/(merchant)/merchant/(dashboard)/_service/check-merchant-related-data.ts}
 */
export async function deleteMerchantAction(props: {
  data: {
    id: string;
  };
}): Promise<{ ok: true } | { ok: false; cause: ErrorResponseBody }> {
  try {
    const user = await checkCurrentUser();

    // ユーザーの権限チェック（自治体担当者、または、その上位権限を持つユーザーのみ）
    checkUserAccess("provider", {
      role: "MEMBER",
      user,
    });

    logServerAction({
      actionName,
      params: props,
      user,
    });

    await db.transaction(async (trx) => {
      // 削除可能な加盟店（無効化済みで関連データが存在しない）を取得
      const merchant = await trx
        .select({
          id: merchants.id,
          bankAccountId: merchants.bankAccountId,
        })
        .from(merchants)
        .leftJoin(merchantStores, eq(merchants.id, merchantStores.merchantId))
        .leftJoin(payments, eq(merchants.id, payments.merchantId))
        .leftJoin(merchantCoupons, eq(merchants.id, merchantCoupons.merchantId))
        .leftJoin(merchantMembers, eq(merchants.id, merchantMembers.merchantId))
        .leftJoin(pointRewards, eq(merchants.id, pointRewards.merchantId))
        .where(
          and(
            eq(merchants.id, props.data.id),
            eq(merchants.status, "INACTIVE"), // 加盟店が無効化されている
            isNull(merchantStores.id), // 店舗が存在しない
            isNull(merchantMembers.id), // 加盟店メンバーが存在しない
            isNull(payments.id), // 支払い情報が存在しない
            isNull(merchantCoupons.id), // クーポン情報が存在しない
            isNull(pointRewards.id), // ポイント交換商品が存在しない
          ),
        )
        .groupBy(merchants.id)
        .limit(1)
        .get();

      if (!merchant) {
        throw new Error("加盟店が見つかりません");
      }

      // 加盟店を削除
      await trx.delete(merchants).where(eq(merchants.id, props.data.id));

      // 関連する銀行口座情報も削除
      await trx
        .delete(bankAccounts)
        .where(eq(bankAccounts.id, merchant.bankAccountId));
    });

    logServerActionSuccess({
      actionName,
      user,
    });

    return { ok: true };
  } catch (e) {
    if (e instanceof ForbiddenError) {
      logServerActionError({
        actionName,
        error: e,
      });
      return {
        ok: false,
        cause: {
          title: e.message,
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }

    if (e instanceof Error) {
      logServerActionError({
        actionName,
        error: e,
      });
      return {
        ok: false,
        cause: {
          title: "加盟店の削除に失敗しました",
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }
    throw e;
  }
}
