import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { DateTime } from "@/core/lib/date";
import { ForbiddenError } from "@/core/lib/exceptions";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { type PageSizeEnum, maxPageSize } from "@/core/types/data-table";
import {
  db,
  merchants,
  payments,
  pointCategories,
  pointEvents,
  providerDivisions,
} from "@/db";
import { ProcessStatusEnum } from "@/db/enum";
import {
  PointEventApplicationStatusEnum,
  type PointEventApplicationStatusType,
  type PointEventStatus,
  PointEventStatusEnum,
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
  lte,
  ne,
  or,
  sql,
} from "drizzle-orm";

/**
 * ポイントイベントの一覧を取得する
 */
export async function listPointEvents({
  page = 0,
  pageSize = 10,
  filter = {},
}: {
  page?: number; // ページ番号。未指定の場合は0
  pageSize?: PageSizeEnum; // 1ページあたりの件数。未指定の場合は10
  filter?: {
    search?: string;
    status?: PointEventStatus[]; // ステータスでのフィルタリング
    merchantId?: string[]; // 加盟店ID
    provider?: boolean; // 自治体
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

  // 検索条件の構築
  const pointEventsSearchConditions = and(
    filter.search
      ? or(
          like(pointEvents.name, `%${filter.search}%`), // ポイントイベント名での検索
          like(providerDivisions.name, `%${filter.search}%`), // 部門名での検索
        )
      : undefined,
    filter.status
      ? or(
          ...filter.status
            .map((status) => {
              switch (status) {
                case "PENDING":
                  return eq(
                    pointEvents.applicationStatus,
                    PointEventApplicationStatusEnum.PENDING,
                  );
                case "REJECTED":
                  return eq(
                    pointEvents.applicationStatus,
                    PointEventApplicationStatusEnum.REJECTED,
                  );
                case "ACTIVE":
                  return and(
                    or(
                      eq(
                        pointEvents.applicationStatus,
                        PointEventApplicationStatusEnum.APPROVED,
                      ),
                      isNull(pointEvents.applicationStatus),
                    ),
                    lte(pointEvents.validFrom, now),
                    gte(pointEvents.validTo, now),
                  );
                case "EXPIRED":
                  return and(
                    or(
                      eq(
                        pointEvents.applicationStatus,
                        PointEventApplicationStatusEnum.APPROVED,
                      ),
                      isNull(pointEvents.applicationStatus),
                    ),
                    lte(pointEvents.validTo, now),
                  );
                case "INACTIVE":
                  return and(
                    or(
                      eq(
                        pointEvents.applicationStatus,
                        PointEventApplicationStatusEnum.APPROVED,
                      ),
                      isNull(pointEvents.applicationStatus),
                    ),
                    gte(pointEvents.validFrom, now),
                  );
                default:
                  return undefined;
              }
            })
            .filter(Boolean),
        )
      : undefined,
    // 主催フィルター
    or(
      filter.merchantId && filter.merchantId.length > 0
        ? inArray(pointEvents.merchantId, filter.merchantId)
        : undefined, // 加盟店IDでの検索
      filter.provider ? isNull(pointEvents.merchantId) : undefined, // 自治体
    ),

    // 下書きを含めない
    or(
      ne(pointEvents.applicationStatus, PointEventApplicationStatusEnum.DRAFT),
      isNull(pointEvents.applicationStatus),
    ),
  );
  // ポイントイベントごとの付与ポイント数を集計するサブクエリ
  const assignedCountSubquery = db
    .select({
      pointEventId: payments.pointEventId,
      count: sql<number>`SUM(${payments.price})`.as("number"),
    })
    .from(payments)
    .where(eq(payments.status, ProcessStatusEnum.SUCCESS))
    .groupBy(payments.pointEventId)
    .as("assignedCount");

  // データの取得と全件数の取得を並列で行う
  const [pointEventList, [{ count: pointEventCount }]] = await db.batch([
    db
      .select({
        id: pointEvents.id,
        name: pointEvents.name,
        rewardPoint: pointEvents.rewardPoint,
        providerDivisionId: pointEvents.providerDivisionId,
        pointCategory: {
          name: pointCategories.name,
        },
        pointCondition: pointEvents.pointCondition,
        limitPoint: pointEvents.limitPoint,
        validFrom: pointEvents.validFrom,
        validTo: pointEvents.validTo,
        assignedCount: assignedCountSubquery.count,
        applicationStatus: pointEvents.applicationStatus,
        providerDivision: {
          name: providerDivisions.name,
        },
        merchant: {
          name: merchants.name,
        },
      })
      .from(pointEvents)
      .innerJoin(
        pointCategories,
        eq(pointEvents.pointCategoryId, pointCategories.id),
      )
      .leftJoin(
        assignedCountSubquery,
        eq(pointEvents.id, assignedCountSubquery.pointEventId),
      )
      .leftJoin(
        providerDivisions,
        eq(pointEvents.providerDivisionId, providerDivisions.id),
      )
      .leftJoin(merchants, eq(pointEvents.merchantId, merchants.id))
      .where(pointEventsSearchConditions)
      .limit(pageSize)
      .offset(page * pageSize)
      .orderBy(desc(pointEvents.createdAt)),

    db
      .select({ count: count() })
      .from(pointEvents)
      .leftJoin(
        providerDivisions,
        eq(pointEvents.providerDivisionId, providerDivisions.id),
      )
      .where(pointEventsSearchConditions),
  ]);

  // 現在ページのデータと件数を返す
  return {
    pointEvents: pointEventList.map((pointEvent) => ({
      ...pointEvent,
      status: getPointEventStatus(
        pointEvent.validFrom,
        pointEvent.validTo,
        pointEvent.applicationStatus,
      ),
    })),
    count: pointEventCount,
  };
}

// 戻り値の型
export type ListPointEventsType = Awaited<ReturnType<typeof listPointEvents>>;

/**
 * ポイントイベントのステータスを取得する
 */
function getPointEventStatus(
  validFrom: Date,
  validTo: Date,
  applicationStatus: PointEventApplicationStatusType | null,
) {
  // 承認以外の場合は申請ステータスを返す
  if (
    applicationStatus !== PointEventApplicationStatusEnum.APPROVED &&
    applicationStatus !== null
  ) {
    return applicationStatus;
  }

  const now = DateTime.now().toJSDate();
  if (validFrom > now) {
    return PointEventStatusEnum.INACTIVE;
  }
  if (validTo < now) {
    return PointEventStatusEnum.EXPIRED;
  }
  if (validFrom <= now && validTo >= now) {
    return PointEventStatusEnum.ACTIVE;
  }
  return null;
}
