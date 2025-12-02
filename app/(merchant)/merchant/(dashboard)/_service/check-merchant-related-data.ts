"use server";

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import {
  db,
  merchantCoupons,
  merchantMembers,
  merchantStores,
  merchants,
  payments,
  pointRewards,
} from "@/db";
import { and, eq, isNull } from "drizzle-orm";

/**
 * [概要]
 * 加盟店の関連データが存在するかチェックする
 *
 * [詳細]
 * 以下の関連データが存在するかチェックする
 * - 店舗
 * - 加盟店メンバー
 * - 支払い情報
 * - クーポン
 * - ポイント交換商品（ステータスが公開のみ）
 *
 * [注意]
 * - where句の条件は、以下のファイルでのwhere句と相関関係があります。
 * - 片方を変更する場合は、もう片方への影響も確認してください。
 * @see {@link app/(merchant)/merchant/(dashboard)/_service/delete-merchant-action.ts}
 */
export async function checkMerchantRelatedData({
  merchantId,
}: {
  merchantId: string;
}) {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（加盟店管理者、または、その上位権限を持つユーザーのみ）
  checkUserAccess("merchant", {
    role: "ADMIN",
    user,
    merchantId,
  });

  // 加盟店の関連データが存在するかチェック
  const result = await db
    .select({
      id: merchants.id,
    })
    .from(merchants)
    .leftJoin(merchantStores, eq(merchants.id, merchantStores.merchantId))
    .leftJoin(merchantMembers, eq(merchants.id, merchantMembers.merchantId))
    .leftJoin(payments, eq(merchants.id, payments.merchantId))
    .leftJoin(merchantCoupons, eq(merchants.id, merchantCoupons.merchantId))
    .leftJoin(pointRewards, eq(merchants.id, pointRewards.merchantId))
    .where(
      and(
        eq(merchants.id, merchantId),
        isNull(merchantStores.id), // 店舗が存在しない
        isNull(merchantMembers.id), // 加盟店メンバーが存在しない
        isNull(payments.id), // 支払い情報が存在しない
        isNull(merchantCoupons.id), // クーポンが存在しない
        isNull(pointRewards.id), // ポイント交換商品が存在しない
      ),
    )
    .groupBy(merchants.id)
    .limit(1)
    .get();

  return {
    hasRelatedData: !result,
  };
}

// 戻り値の型
export type CheckMerchantRelatedDataType = Awaited<
  ReturnType<typeof checkMerchantRelatedData>
>;
