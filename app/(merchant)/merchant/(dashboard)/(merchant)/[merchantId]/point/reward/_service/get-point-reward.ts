import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db, merchants, pointRewards, providerDivisions } from "@/db";
import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";

/**
 * ポイント交換商品の詳細を取得する
 */
export async function getPointReward(id: string, merchantId: string) {
  const user = await checkCurrentUser();
  // ユーザーの権限チェック（加盟店管理者のみ）
  checkUserAccess("merchant", {
    role: "ADMIN",
    merchantId,
    user,
  });

  const [pointReward] = await db
    .select({
      id: pointRewards.id,
      name: pointRewards.name,
      image: pointRewards.image,
      category: pointRewards.category,
      requiredPoint: pointRewards.requiredPoint,
      merchantId: pointRewards.merchantId,
      limitCount: pointRewards.limitCount,
      rewardEndAt: pointRewards.rewardEndAt,
      validUntil: pointRewards.validUntil,
      description: pointRewards.description,
      notice: pointRewards.notice,
      status: pointRewards.status,
      applicationStatus: pointRewards.applicationStatus,
      rejectionReason: pointRewards.rejectionReason,
      createdByMerchantId: pointRewards.createdByMerchantId,
      merchantStoreId: pointRewards.merchantStoreId,
      merchant: {
        id: merchants.id,
        name: merchants.name,
        status: merchants.status,
      },
      providerDivision: {
        name: providerDivisions.name,
      },
    })
    .from(pointRewards)
    .leftJoin(merchants, eq(pointRewards.merchantId, merchants.id))
    .leftJoin(
      providerDivisions,
      eq(pointRewards.providerDivisionId, providerDivisions.id),
    )
    .where(
      and(eq(pointRewards.id, id), eq(pointRewards.merchantId, merchantId)),
    )
    .limit(1);

  if (!pointReward) {
    return notFound();
  }

  return pointReward;
}

// 戻り値の型
export type GetPointRewardType = Awaited<ReturnType<typeof getPointReward>>;
