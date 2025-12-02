"use server";

import {
  db,
  payments,
  pointRewardDonation,
  pointRewardShipments,
  pointRewardUsage,
  pointRewards,
} from "@/db";
import { PaymentStatusEnum } from "@/db/enum";
import { and, eq, sql } from "drizzle-orm";
import { checkAlreadyReachedLimit } from "../../_utils/pointReward/check-already-reached-limit";

/**
 * [概要]
 * ポイント交換商品の交換数が上限数を超えているかどうかをチェックする
 */
export async function checkExceededMaxCount(rewardId: string) {
  // ポイント交換商品の交換数を取得
  const [[reward], [rewardPaymentSummary]] = await db.batch([
    db
      .select({
        limitCount: pointRewards.limitCount,
      })
      .from(pointRewards)
      .where(eq(pointRewards.id, rewardId))
      .limit(1),
    db
      .select({
        count: sql<number>`
          COALESCE(COUNT(${pointRewardUsage.id}), 0) +
          COALESCE(SUM(${pointRewardDonation.count}), 0) +
          COALESCE(SUM(${pointRewardShipments.count}), 0)
        `, // 交換数の合計
      })
      .from(payments)
      .leftJoin(
        pointRewardUsage,
        eq(pointRewardUsage.id, payments.pointRewardUsageId),
      )
      .leftJoin(
        pointRewardDonation,
        eq(pointRewardDonation.id, payments.pointRewardDonationId),
      )
      .leftJoin(
        pointRewardShipments,
        eq(pointRewardShipments.id, payments.pointRewardShipmentId),
      )
      .where(
        and(
          eq(payments.pointRewardId, rewardId),
          eq(payments.status, PaymentStatusEnum.SUCCESS),
        ),
      ),
  ]);

  if (!reward) {
    throw new Error("ポイント交換商品が見つかりません");
  }

  // 現在の交換数を取得
  const currentCount = rewardPaymentSummary?.count || 0;

  // 交換数が上限数を超えている場合
  if (checkAlreadyReachedLimit(currentCount, reward.limitCount)) {
    return {
      exceeded: true,
      limitCount: reward.limitCount,
      count: currentCount,
    };
  }

  // 交換数が上限数を超えていない場合
  return {
    exceeded: false,
    limitCount: reward.limitCount,
    count: currentCount,
  };
}

// 戻り値の型
export type CheckExceededMaxCountType = Awaited<
  ReturnType<typeof checkExceededMaxCount>
>;
