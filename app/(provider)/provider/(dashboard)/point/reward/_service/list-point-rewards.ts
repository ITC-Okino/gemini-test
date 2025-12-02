import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { DateTime } from "@/core/lib/date";
import { ForbiddenError } from "@/core/lib/exceptions";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { toArray } from "@/core/lib/utils/utils";
import { type PageSizeEnum, maxPageSize } from "@/core/types/data-table";
import {
  db,
  merchantStores,
  merchants,
  payments,
  pointRewards,
  providerDivisions,
} from "@/db";
import {
  ActiveStatusEnum,
  PaymentTypeEnum,
  ProcessStatusEnum,
} from "@/db/enum";
import {
  PointEventApplicationStatusEnum,
  type PointRewardApplicationStatusType,
  PointRewardCategoryEnum,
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
  ne,
  or,
} from "drizzle-orm";

/**
 * ポイント交換商品の一覧を取得する
 */
export async function listPointRewards({
  page = 0,
  pageSize = 10,
  filter = {},
}: {
  page?: number;
  pageSize?: PageSizeEnum;
  filter?: {
    search?: string;
    category?: string[];
    status?: string[];
    createdByMerchantId?: string[]; // 発行元（作成加盟店）
    provider?: boolean; // 発行元（自治体）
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
  const categories = toArray(filter.category);
  const statusList = toArray(filter.status);

  // 検索条件の構築
  const pointRewardsSearchConditions = and(
    // キーワード検索
    filter.search
      ? or(
          like(pointRewards.name, `%${filter.search}%`),
          like(merchants.name, `%${filter.search}%`),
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
    // 公開(ACTIVE)： applicationStatus = "APPROVED"または未設定 && status = "ACTIVE" && rewardEndAt >= 現在日時
    // 公開終了(EXPIRED)： applicationStatus = "APPROVED"または未設定 && status = "ACTIVE" && rewardEndAt < 現在日時
    // 非公開(INACTIVE)： applicationStatus = "APPROVED"または未設定 && status = "INACTIVE"
    // 申請中(PENDING)： applicationStatus = "PENDING"
    // 却下(REJECTED)： applicationStatus = "REJECTED"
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
                eq(pointRewards.status, PointRewardStatusEnum.INACTIVE),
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
        )
      : undefined,

    // 発行元の検索条件
    or(
      filter.createdByMerchantId && filter.createdByMerchantId.length > 0
        ? inArray(pointRewards.createdByMerchantId, filter.createdByMerchantId)
        : undefined, // 作成加盟店IDでの検索
      filter.provider ? isNull(pointRewards.createdByMerchantId) : undefined, // 自治体
    ),

    // 下書きを含めない
    or(
      ne(pointRewards.applicationStatus, PointEventApplicationStatusEnum.DRAFT),
      isNull(pointRewards.applicationStatus),
    ),

    // OP_GIFTを除外（プロバイダーのポイント交換商品一覧では表示しない）
    ne(pointRewards.category, PointRewardCategoryEnum.OP_GIFT),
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
        merchantStoreName: merchantStores.name,
        createdByMerchantId: pointRewards.createdByMerchantId,
        providerDivision: {
          name: providerDivisions.name,
        },
        applicationStatus: pointRewards.applicationStatus,
      })
      .from(pointRewards)
      .leftJoin(merchants, eq(pointRewards.merchantId, merchants.id))
      .leftJoin(
        merchantStores,
        eq(pointRewards.merchantStoreId, merchantStores.id),
      )
      .leftJoin(
        exchangeCountSubquery,
        eq(pointRewards.id, exchangeCountSubquery.pointRewardId),
      )
      .leftJoin(
        providerDivisions,
        eq(pointRewards.providerDivisionId, providerDivisions.id),
      )
      .where(pointRewardsSearchConditions)
      .limit(pageSize)
      .offset(page * pageSize)
      .orderBy(desc(pointRewards.createdAt)),

    db
      .select({ count: count() })
      .from(pointRewards)
      .leftJoin(merchants, eq(pointRewards.merchantId, merchants.id))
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
