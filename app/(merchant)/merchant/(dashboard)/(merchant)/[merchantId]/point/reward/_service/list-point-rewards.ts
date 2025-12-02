import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { DateTime } from "@/core/lib/date";
import { ForbiddenError } from "@/core/lib/exceptions";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { toArray } from "@/core/lib/utils/utils";
import { type PageSizeEnum, maxPageSize } from "@/core/types/data-table";
import { db, merchantStores, merchants, payments, pointRewards } from "@/db";
import {
  ActiveStatusEnum,
  PaymentTypeEnum,
  ProcessStatusEnum,
} from "@/db/enum";
import {
  PointEventApplicationStatusEnum,
  type PointRewardApplicationStatusType,
  type PointRewardCategoryEnum,
  PointRewardDisplayStatusEnum,
  PointRewardStatusEnum,
  type PointRewardStatusType,
} from "@/db/schema/point.enum";
import {
  and,
  count,
  desc,
  eq,
  gte,
  inArray,
  isNull,
  like,
  lt,
  or,
} from "drizzle-orm";

/**
 * ポイント交換商品の一覧を取得する
 */
export async function listPointRewards({
  merchantId,
  page = 0,
  pageSize = 10,
  filter = {},
}: {
  merchantId: string;
  page?: number;
  pageSize?: PageSizeEnum;
  filter?: {
    search?: string;
    status?: string[];
    category?: string[];
  };
}) {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（加盟店管理者のみ）
  checkUserAccess("merchant", {
    role: "ADMIN",
    user,
    merchantId,
  });

  // レコード件数チェック
  if (pageSize > maxPageSize) {
    throw new ForbiddenError("ページサイズが大きすぎます");
  }

  const now = DateTime.now().toJSDate();
  const statusList = toArray(filter.status);
  const categories = toArray(filter.category);

  // 検索条件の構築
  const pointRewardsSearchConditions = and(
    eq(pointRewards.merchantId, merchantId),
    filter.search
      ? or(
          like(pointRewards.name, `%${filter.search}%`),
          like(merchantStores.name, `%${filter.search}%`),
        )
      : undefined,

    // 商品種別の検索条件
    categories.length > 0
      ? inArray(
          pointRewards.category,
          categories as Array<keyof typeof PointRewardCategoryEnum>,
        )
      : undefined,

    // ステータスの検索条件
    // 公開： pointRewards.status = "ACTIVE" && pointRewards.rewardEndAt >= Date.now()
    // 公開終了： pointRewards.status = "ACTIVE" && pointRewards.rewardEndAt < Date.now()
    // 非公開： pointRewards.status = "INACTIVE"
    // 下書き： pointRewards.applicationStatus = "DRAFT"
    // 申請中： pointRewards.applicationStatus = "PENDING"
    // 却下： pointRewards.applicationStatus = "REJECTED"
    statusList.length > 0
      ? or(
          statusList.includes("DRAFT")
            ? eq(
                pointRewards.applicationStatus,
                PointEventApplicationStatusEnum.DRAFT,
              )
            : undefined,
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
                eq(pointRewards.status, ActiveStatusEnum.INACTIVE),
                or(
                  eq(
                    pointRewards.applicationStatus,
                    PointEventApplicationStatusEnum.APPROVED,
                  ),
                  isNull(pointRewards.applicationStatus),
                ),
              )
            : undefined,
          statusList.includes("EXPIRED")
            ? and(
                eq(pointRewards.status, ActiveStatusEnum.ACTIVE),
                or(
                  eq(
                    pointRewards.applicationStatus,
                    PointEventApplicationStatusEnum.APPROVED,
                  ),
                  isNull(pointRewards.applicationStatus),
                ),
                lt(pointRewards.rewardEndAt, now),
              )
            : undefined,
          statusList.includes("ACTIVE")
            ? and(
                eq(pointRewards.status, ActiveStatusEnum.ACTIVE),
                or(
                  eq(
                    pointRewards.applicationStatus,
                    PointEventApplicationStatusEnum.APPROVED,
                  ),
                  isNull(pointRewards.applicationStatus),
                ),
                gte(pointRewards.rewardEndAt, now),
              )
            : undefined,
        )
      : undefined,
  );

  // 交換数を集計するサブクエリ
  const exchangeCountSubquery = db
    .select({
      pointRewardId: payments.pointRewardId,
      count: count().as("number"),
    })
    .from(payments)
    .where(
      and(
        eq(payments.status, ProcessStatusEnum.SUCCESS),
        eq(payments.merchantId, merchantId),

        // ポイント交換利用申し込み履歴のみ
        eq(payments.type, PaymentTypeEnum.POINT_REWARD),
      ),
    )
    .groupBy(payments.pointRewardId)
    .as("exchangeCount");

  // データの取得と全件数の取得を並列で行う
  const [pointRewardList, [{ count: pointRewardCount }]] = await db.batch([
    db
      .select({
        id: pointRewards.id,
        name: pointRewards.name,
        category: pointRewards.category,
        rewardEndAt: pointRewards.rewardEndAt,
        limitCount: pointRewards.limitCount,
        exchangeCount: exchangeCountSubquery.count,
        status: pointRewards.status,
        merchantName: merchants.name,
        applicationStatus: pointRewards.applicationStatus,
        merchantStore: {
          name: merchantStores.name,
        },
      })
      .from(pointRewards)
      .leftJoin(merchants, eq(pointRewards.merchantId, merchants.id))
      .leftJoin(
        exchangeCountSubquery,
        eq(pointRewards.id, exchangeCountSubquery.pointRewardId),
      )
      .leftJoin(
        merchantStores,
        eq(pointRewards.merchantStoreId, merchantStores.id),
      )
      .where(pointRewardsSearchConditions)
      .limit(pageSize)
      .offset(page * pageSize)
      .orderBy(desc(pointRewards.createdAt)),

    db
      .select({ count: count() })
      .from(pointRewards)
      .leftJoin(merchants, eq(pointRewards.merchantId, merchants.id))
      .leftJoin(
        merchantStores,
        eq(pointRewards.merchantStoreId, merchantStores.id),
      )
      .where(pointRewardsSearchConditions),
  ]);

  // 現在ページのデータと件数を返す
  return {
    pointRewards: pointRewardList.map((pointReward) => ({
      ...pointReward,
      status: getPointRewardStatus(
        pointReward.rewardEndAt,
        pointReward.status,
        pointReward.applicationStatus,
      ),
      exchangeCount: pointReward.exchangeCount ?? 0,
    })),
    count: pointRewardCount,
  };
}

// 戻り値の型
export type ListPointRewardsType = Awaited<ReturnType<typeof listPointRewards>>;

/**
 * ポイント交換商品のステータスを取得する
 */
function getPointRewardStatus(
  rewardEndAt: Date,
  status: PointRewardStatusType,
  applicationStatus: PointRewardApplicationStatusType | null,
) {
  // 承認以外の場合は申請ステータスを返す
  if (
    applicationStatus !== PointEventApplicationStatusEnum.APPROVED &&
    applicationStatus !== null
  ) {
    return applicationStatus;
  }

  if (status === PointRewardStatusEnum.INACTIVE) {
    return PointRewardStatusEnum.INACTIVE;
  }

  const now = DateTime.now().toJSDate();
  if (rewardEndAt < now) {
    return PointRewardDisplayStatusEnum.EXPIRED;
  }
  if (rewardEndAt >= now) {
    return PointRewardDisplayStatusEnum.ACTIVE;
  }
  return null;
}
