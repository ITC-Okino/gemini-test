import { calculateOPGiftDisplayStatus } from "@/app/_service/op-gift/calculate-op-gift-display-status";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { DateTime } from "@/core/lib/date";
import { ForbiddenError } from "@/core/lib/exceptions";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { toArray } from "@/core/lib/utils/utils";
import type { PageSizeEnum } from "@/core/types/data-table";
import { maxPageSize } from "@/core/types/data-table";
import { db } from "@/db";
import { ActiveStatusEnum } from "@/db/enum";
import {
  pointRewardOPGift,
  pointRewardOPGiftCardStocks,
  pointRewards,
} from "@/db/schema/point";
import { PointEventApplicationStatusEnum } from "@/db/schema/point.enum";
import {
  and,
  count,
  desc,
  eq,
  gte,
  isNull,
  like,
  lt,
  or,
  sql,
} from "drizzle-orm";

/**
 * OPギフト商品の一覧を取得する
 */
export async function listOPGiftRewards({
  page = 0,
  pageSize = 10,
  filter = {},
}: {
  page?: number;
  pageSize?: PageSizeEnum;
  filter?: {
    search?: string;
    status?: string[];
  };
} = {}) {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（自治体担当者、または、その上位権限を持つユーザーのみ）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  // レコード件数チェック
  if (pageSize > maxPageSize) {
    throw new ForbiddenError("ページサイズが大きすぎます");
  }

  const now = DateTime.now().toJSDate();
  const statusList = toArray(filter.status);

  // ACTIVE/EXPIRED/INACTIVEのフィルタが含まれているかチェック
  // これらは在庫数に依存するため、後処理でのフィルタリングが必要
  const hasStockDependentFilter = statusList.some((s) =>
    ["ACTIVE", "EXPIRED", "INACTIVE"].includes(s),
  );

  // 検索条件の構築
  // ステータスの検索条件（他の list-point-rewards.ts と同じロジック）
  // 公開(ACTIVE)： applicationStatus = "APPROVED"または未設定 && status = "ACTIVE" && rewardEndAt >= 現在日時 && 在庫あり
  // 公開終了(EXPIRED)： applicationStatus = "APPROVED"または未設定 && status = "ACTIVE" && (rewardEndAt < 現在日時 || 在庫なし)
  // 非公開(INACTIVE)： applicationStatus = "APPROVED"または未設定 && status = "INACTIVE"
  // 申請中(PENDING)： applicationStatus = "PENDING"
  // 却下(REJECTED)： applicationStatus = "REJECTED"
  const searchConditions = and(
    // カテゴリーはOP_GIFTのみ
    eq(pointRewards.category, "OP_GIFT"),
    // キーワード検索
    filter.search ? like(pointRewards.name, `%${filter.search}%`) : undefined,
    // ステータスの検索条件
    statusList.length > 0
      ? or(
          statusList.includes("PENDING")
            ? eq(
                pointRewards.applicationStatus,
                PointEventApplicationStatusEnum.PENDING,
              )
            : undefined,
          statusList.includes("REJECTED")
            ? eq(
                pointRewards.applicationStatus,
                PointEventApplicationStatusEnum.REJECTED,
              )
            : undefined,
          statusList.includes("INACTIVE")
            ? and(
                or(
                  eq(
                    pointRewards.applicationStatus,
                    PointEventApplicationStatusEnum.APPROVED,
                  ),
                  isNull(pointRewards.applicationStatus),
                ),
                eq(pointRewards.status, ActiveStatusEnum.INACTIVE),
              )
            : undefined,
          // ACTIVE と EXPIRED は計算済みステータスだが、
          // rewardEndAt で絞り込むことで大半のレコードを除外できる
          // （在庫有無の判定は後処理で行う）
          statusList.includes("ACTIVE")
            ? and(
                or(
                  eq(
                    pointRewards.applicationStatus,
                    PointEventApplicationStatusEnum.APPROVED,
                  ),
                  isNull(pointRewards.applicationStatus),
                ),
                eq(pointRewards.status, ActiveStatusEnum.ACTIVE),
                gte(pointRewards.rewardEndAt, now),
              )
            : undefined,
          statusList.includes("EXPIRED")
            ? and(
                or(
                  eq(
                    pointRewards.applicationStatus,
                    PointEventApplicationStatusEnum.APPROVED,
                  ),
                  isNull(pointRewards.applicationStatus),
                ),
                eq(pointRewards.status, ActiveStatusEnum.ACTIVE),
                lt(pointRewards.rewardEndAt, now),
              )
            : undefined,
        )
      : undefined,
  );

  // ACTIVE/EXPIREDフィルタの場合、在庫数を考慮した正確なカウントが必要
  // そのため、ページネーションなしで全件取得し、在庫でフィルタ後にページネーションを適用
  if (hasStockDependentFilter) {
    // 全件取得（在庫でのフィルタリングが必要なため）
    const allRewards = await db
      .select({
        id: pointRewards.id,
        name: pointRewards.name,
        image: pointRewards.image,
        requiredPoint: pointRewards.requiredPoint,
        rewardEndAt: pointRewards.rewardEndAt,
        status: pointRewards.status,
        applicationStatus: pointRewards.applicationStatus,
        availableGiftCodeCount: count(pointRewardOPGiftCardStocks.id).mapWith(
          Number,
        ),
        applicationCount:
          sql<number>`COUNT(DISTINCT ${pointRewardOPGift.id})`.mapWith(Number),
      })
      .from(pointRewards)
      .leftJoin(
        pointRewardOPGiftCardStocks,
        and(
          eq(pointRewardOPGiftCardStocks.pointRewardId, pointRewards.id),
          eq(pointRewardOPGiftCardStocks.activated, false),
          eq(pointRewardOPGiftCardStocks.deleted, false),
        ),
      )
      .leftJoin(
        pointRewardOPGift,
        eq(pointRewardOPGift.pointRewardId, pointRewards.id),
      )
      .where(searchConditions)
      .groupBy(pointRewards.id)
      .orderBy(desc(pointRewards.createdAt));

    // 表示用ステータスを計算
    const mappedRewards = allRewards.map((reward) => ({
      ...reward,
      status: calculateOPGiftDisplayStatus(
        reward.applicationStatus,
        reward.status,
        reward.rewardEndAt,
        reward.availableGiftCodeCount,
      ),
      applicationCount: reward.applicationCount ?? 0,
    }));

    // 在庫を考慮したステータスでフィルタリング
    const filteredRewards = mappedRewards.filter((reward) =>
      statusList.includes(reward.status),
    );

    // ページネーションを適用
    const paginatedRewards = filteredRewards.slice(
      page * pageSize,
      (page + 1) * pageSize,
    );

    return {
      opGiftRewards: paginatedRewards,
      count: filteredRewards.length,
    };
  }

  // ACTIVE/EXPIREDフィルタがない場合は通常のDBクエリでOK
  const opGiftRewardList = await db
    .select({
      id: pointRewards.id,
      name: pointRewards.name,
      image: pointRewards.image,
      requiredPoint: pointRewards.requiredPoint,
      rewardEndAt: pointRewards.rewardEndAt,
      status: pointRewards.status,
      applicationStatus: pointRewards.applicationStatus,
      availableGiftCodeCount: count(pointRewardOPGiftCardStocks.id).mapWith(
        Number,
      ),
      applicationCount:
        sql<number>`COUNT(DISTINCT ${pointRewardOPGift.id})`.mapWith(Number),
    })
    .from(pointRewards)
    .leftJoin(
      pointRewardOPGiftCardStocks,
      and(
        eq(pointRewardOPGiftCardStocks.pointRewardId, pointRewards.id),
        eq(pointRewardOPGiftCardStocks.activated, false),
        eq(pointRewardOPGiftCardStocks.deleted, false),
      ),
    )
    .leftJoin(
      pointRewardOPGift,
      eq(pointRewardOPGift.pointRewardId, pointRewards.id),
    )
    .where(searchConditions)
    .groupBy(pointRewards.id)
    .limit(pageSize)
    .offset(page * pageSize)
    .orderBy(desc(pointRewards.createdAt));

  // 全件数の取得
  const [{ count: opGiftRewardCount }] = await db
    .select({ count: count() })
    .from(pointRewards)
    .where(searchConditions);

  // 結果をマップして表示用ステータスを計算
  const mappedRewards = opGiftRewardList.map((reward) => ({
    ...reward,
    status: calculateOPGiftDisplayStatus(
      reward.applicationStatus,
      reward.status,
      reward.rewardEndAt,
      reward.availableGiftCodeCount,
    ),
    applicationCount: reward.applicationCount ?? 0,
  }));

  // 現在ページのデータと件数を返す
  return {
    opGiftRewards: mappedRewards,
    count: opGiftRewardCount,
  };
}

// 戻り値の型
export type ListOPGiftRewardsType = Awaited<
  ReturnType<typeof listOPGiftRewards>
>;
