import { opGiftConfig } from "@/app/_config/op-gift/config";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db, pointRewards } from "@/db";
import { eq } from "drizzle-orm";

/**
 * [概要]
 * OPギフト商品詳細を取得
 *
 * [詳細]
 * - IDから商品詳細を取得
 * - システム設定（固定値）をマージ
 * - 認証・認可チェックを実施
 */
export async function getOPGiftReward(id: string) {
  // ユーザーの認証チェック
  const user = await checkCurrentUser();

  // ユーザーの権限チェック
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  const [reward] = await db
    .select()
    .from(pointRewards)
    .where(eq(pointRewards.id, id))
    .limit(1);

  if (!reward) {
    return null;
  }

  // 商品がOPギフトカテゴリであることを確認
  if (reward.category !== "OP_GIFT") {
    return null;
  }

  return {
    id: reward.id,
    name: reward.name,
    image: reward.image || "",
    requiredPoint: reward.requiredPoint,
    rewardEndAt: reward.rewardEndAt,
    status: reward.status,

    // システム設定から固定値をマージ
    issuer: opGiftConfig.issuer,
    expirationLabel: opGiftConfig.expirationLabel,
    description: opGiftConfig.description.intro,
    notice: opGiftConfig.notice,

    createdAt: reward.createdAt,
    updatedAt: reward.updatedAt,
  };
}

export type GetOPGiftRewardType = NonNullable<
  Awaited<ReturnType<typeof getOPGiftReward>>
>;
