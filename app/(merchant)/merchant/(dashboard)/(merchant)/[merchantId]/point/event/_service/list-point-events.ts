import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { DateTime } from "@/core/lib/date";
import { ForbiddenError } from "@/core/lib/exceptions";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { type PageSizeEnum, maxPageSize } from "@/core/types/data-table";
import {
  db,
  merchantStores,
  payments,
  pointCategories,
  pointEventToMerchantStore,
  pointEvents,
} from "@/db";
import { ProcessStatusEnum } from "@/db/enum";
import {
  PointEventApplicationStatusEnum,
  type PointEventApplicationStatusType,
  type PointEventStatus,
  PointEventStatusEnum,
} from "@/db/schema/point.enum";
import { and, count, desc, eq, gte, like, lte, or, sql } from "drizzle-orm";

/**
 * ポイントイベントの一覧を取得する
 */
export async function listPointEvents({
  page = 0,
  pageSize = 10,
  filter = {},
  merchantId,
}: {
  page?: number; // ページ番号。未指定の場合は0
  pageSize?: PageSizeEnum; // 1ページあたりの件数。未指定の場合は10
  filter?: {
    search?: string;
    status?: Exclude<PointEventStatus, "APPROVED">[]; // ステータスでのフィルタリング
  };
  merchantId: string; // 加盟店ID
}) {
  const user = await checkCurrentUser();
  // ユーザーの権限チェック（加盟店管理者 または 上位権限）
  checkUserAccess("merchant", {
    role: "ADMIN",
    merchantId,
    user,
  });

  // レコード件数チェック
  if (pageSize > maxPageSize) {
    throw new ForbiddenError("ページサイズが大きすぎます");
  }

  const now = DateTime.now().toJSDate();

  // 検索条件の構築
  const pointEventsSearchConditions = and(
    eq(pointEvents.merchantId, merchantId),
    filter.search
      ? or(
          like(pointEvents.name, `%${filter.search}%`), // ポイントイベント名での検索
        )
      : undefined,
    filter.status
      ? or(
          ...filter.status
            .map((status) => {
              switch (status) {
                case "DRAFT":
                  return eq(
                    pointEvents.applicationStatus,
                    PointEventApplicationStatusEnum.DRAFT,
                  );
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
                    eq(
                      pointEvents.applicationStatus,
                      PointEventApplicationStatusEnum.APPROVED,
                    ),
                    lte(pointEvents.validFrom, now),
                    gte(pointEvents.validTo, now),
                  );
                case "EXPIRED":
                  return and(
                    eq(
                      pointEvents.applicationStatus,
                      PointEventApplicationStatusEnum.APPROVED,
                    ),
                    lte(pointEvents.validTo, now),
                  );
                case "INACTIVE":
                  return and(
                    eq(
                      pointEvents.applicationStatus,
                      PointEventApplicationStatusEnum.APPROVED,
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
        pointCategory: {
          name: pointCategories.name,
        },
        pointCondition: pointEvents.pointCondition,
        limitPoint: pointEvents.limitPoint,
        validFrom: pointEvents.validFrom,
        validTo: pointEvents.validTo,
        assignedCount: assignedCountSubquery.count,
        applicationStatus: pointEvents.applicationStatus,
        merchantStore: {
          id: pointEventToMerchantStore.merchantStoreId,
          name: merchantStores.name,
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
        pointEventToMerchantStore,
        eq(pointEvents.id, pointEventToMerchantStore.pointEventId),
      )
      .leftJoin(
        merchantStores,
        eq(pointEventToMerchantStore.merchantStoreId, merchantStores.id),
      )
      .where(pointEventsSearchConditions)
      .limit(pageSize)
      .offset(page * pageSize)
      .orderBy(desc(pointEvents.createdAt)),

    db
      .select({ count: count() })
      .from(pointEvents)
      .where(pointEventsSearchConditions),
  ]);

  // 重複するpointEventIdのmerchantStoreを配列にまとめる
  const formattedPointEventList = pointEventList.reduce(
    (acc, { merchantStore, ...pointEvent }) => {
      // すでに同じpointEventIdが存在するか確認
      const existingIndex = acc.findIndex((item) => item.id === pointEvent.id);

      // 重複するpointEventIdが存在する場合
      if (existingIndex !== -1) {
        // 既存のpointEventに店舗情報を追加（重複を避けるため）
        if (merchantStore.id && merchantStore.name) {
          acc[existingIndex].merchantStores.push(merchantStore.name);
        }
      } else {
        // 新しいpointEventを追加
        acc.push({
          ...pointEvent,
          status: getPointEventStatus(
            pointEvent.validFrom,
            pointEvent.validTo,
            pointEvent.applicationStatus,
          ),
          merchantStores:
            merchantStore.id && merchantStore.name ? [merchantStore.name] : [],
        });
      }

      return acc;
    },
    [] as Array<
      Omit<(typeof pointEventList)[number], "merchantStore"> & {
        status: Omit<PointEventStatus, "APPROVED"> | null;
        merchantStores: Array<string>;
      }
    >,
  );

  return {
    pointEvents: formattedPointEventList,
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
