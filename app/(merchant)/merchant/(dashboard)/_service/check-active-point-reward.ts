"use server";

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db, pointRewards } from "@/db";
import { and, eq } from "drizzle-orm";

/**
 * [概要]
 * 加盟店に紐づくポイント交換商品で、ステータスが有効のものが1つでも存在するかチェックする
 *
 * @see {@link app/(merchant)/merchant/(dashboard)/_service/delete-merchant-action.ts}
 */
export async function checkActivePointReward({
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
      id: pointRewards.id,
    })
    .from(pointRewards)
    .where(
      // ポイント交換商品の対象加盟店がある場合は、ポイント交換商品のステータスが非アクティブであること
      and(
        eq(pointRewards.merchantId, merchantId),
        eq(pointRewards.status, "ACTIVE"),
      ),
    )
    .limit(1)
    .get();

  return {
    hasActivePointReward: !!result,
  };
}

// 戻り値の型
export type HasActivePointRewardType = Awaited<
  ReturnType<typeof checkActivePointReward>
>;
