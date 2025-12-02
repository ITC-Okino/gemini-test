import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { NotFoundError } from "@/core/lib/exceptions";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import {
  db,
  merchantStores,
  merchants,
  pointRewards,
  providerDivisions,
} from "@/db";
import { eq } from "drizzle-orm";

/**
 * ポイント交換商品の詳細を取得する
 */
export async function getPointReward(id: string) {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（自治体担当者、または、その上位権限を持つユーザーのみ）
  checkUserAccess("provider", {
    role: "MEMBER",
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
      merchant: {
        id: merchants.id,
        name: merchants.name,
        status: merchants.status,
      },
      merchantStore: {
        id: merchantStores.id,
        name: merchantStores.name,
      },
      providerDivision: {
        id: providerDivisions.id,
        name: providerDivisions.name,
      },
    })
    .from(pointRewards)
    .leftJoin(merchants, eq(pointRewards.merchantId, merchants.id))
    .leftJoin(
      merchantStores,
      eq(pointRewards.merchantStoreId, merchantStores.id),
    )
    .leftJoin(
      providerDivisions,
      eq(pointRewards.providerDivisionId, providerDivisions.id),
    )
    .where(eq(pointRewards.id, id))
    .limit(1);

  if (!pointReward) {
    throw new NotFoundError("ポイント交換商品が見つかりません");
  }

  return pointReward;
}

// 戻り値の型
export type GetPointRewardType = Awaited<ReturnType<typeof getPointReward>>;
