import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { maxSearchDays } from "@/core/lib/date/constants";
import { validateDateRange } from "@/core/lib/date/validate-date-ranges";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { type PageSizeEnum, maxPageSize } from "@/core/types/data-table";
import { db, payments, pointEvents } from "@/db";
import { PaymentTypeEnum, ProcessStatusEnum } from "@/db/enum";
import { PointEventApplicationStatusEnum } from "@/db/schema/point.enum";
import {
  and,
  between,
  count,
  desc,
  eq,
  gte,
  isNotNull,
  isNull,
  like,
  lte,
  or,
  sql,
} from "drizzle-orm";

/**
 * ポイント発行集計の検索条件を構築する
 */
function buildSearchConditions({
  search,
  from,
  to,
}: {
  search?: string;
  from: Date;
  to: Date;
}) {
  return and(
    // キーワード検索（イベント名）
    search ? like(pointEvents.name, `%${search}%`) : undefined,

    // 期間条件（フィルター期間内に開催されているポイントイベントを取得）
    and(
      lte(pointEvents.validFrom, to), // 開催期間開始日がフィルター期間の終了日以前
      gte(pointEvents.validTo, from), // 開催期間終了日がフィルター期間の開始日以降
    ),

    // 自治体作成のポイントイベント、または加盟店作成かつ承認済み済みのポイントイベントを集計対象とする
    or(
      and(
        eq(
          pointEvents.applicationStatus,
          PointEventApplicationStatusEnum.APPROVED,
        ),
        isNotNull(pointEvents.merchantId),
      ),
      and(
        isNull(pointEvents.applicationStatus),
        isNull(pointEvents.merchantId),
      ),
    ),
  );
}

/**
 * ポイント発行の集計条件を構築する
 */
function buildPaymentConditions({
  from,
  to,
  baseConditions,
}: {
  from: Date;
  to: Date;
  baseConditions: ReturnType<typeof and>;
}) {
  return and(
    baseConditions,

    // フィルター期間内のポイント発行のみを対象とする
    between(payments.tranAt, from, to),
    eq(payments.status, ProcessStatusEnum.SUCCESS),
    eq(payments.type, PaymentTypeEnum.POINT_EVENT),
  );
}

/**
 * ポイント発行集計を取得する
 */
export async function getPointIssuanceSummary({
  page = 0,
  pageSize = 10,
  filter,
}: {
  page?: number;
  pageSize?: PageSizeEnum;
  filter: {
    // キーワード検索
    search?: string;
    // ポイントイベントの開催期間フィルター
    from: Date;
    to: Date;
  };
}) {
  const { from, to, search } = filter;

  // ユーザー認証と権限チェック
  const user = await checkCurrentUser();
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  // 入力値のバリデーション
  if (pageSize > maxPageSize) {
    throw new Error("ページサイズが大きすぎます");
  }

  validateDateRange({
    from: filter.from,
    to: filter.to,
    maxSearchDays: maxSearchDays,
  });

  // 検索条件を構築
  const baseConditions = buildSearchConditions({ search, from, to });

  // フィルター期間内のポイント発行のみを集計するサブクエリ
  const issuanceCountSubquery = db
    .select({
      pointEventId: payments.pointEventId,
      count: sql<number>`SUM(${payments.price})`.as("number"),
    })
    .from(payments)
    .innerJoin(pointEvents, eq(payments.pointEventId, pointEvents.id))
    .where(buildPaymentConditions({ from, to, baseConditions }))
    .groupBy(payments.pointEventId)
    .as("issuanceCount");

  // データの取得と全件数の取得を並列で行う
  const [pointEventList, [{ count: pointEventCount }], [{ totalIssuance }]] =
    await db.batch([
      // ポイントイベント一覧の取得
      db
        .select({
          id: pointEvents.id,
          name: pointEvents.name,
          // 付与数
          issuanceCount: issuanceCountSubquery.count,
        })
        .from(pointEvents)
        .leftJoin(
          issuanceCountSubquery,
          eq(pointEvents.id, issuanceCountSubquery.pointEventId),
        )
        .where(baseConditions)
        .limit(pageSize)
        .offset(page * pageSize)
        .orderBy(desc(pointEvents.createdAt)),

      // ポイントイベント一覧の件数取得
      db
        .select({ count: count() })
        .from(pointEvents)
        .where(baseConditions),

      // フィルター期間内の全体の付与数合計を取得
      db
        .select({
          totalIssuance:
            sql<number>`COALESCE(SUM(${payments.price}), 0)`.mapWith(
              (value) => Number(value) || 0,
            ),
        })
        .from(payments)
        .innerJoin(pointEvents, eq(payments.pointEventId, pointEvents.id))
        .where(buildPaymentConditions({ from, to, baseConditions })),
    ]);

  return {
    summary: {
      totalIssuance,
    },
    summaries: pointEventList.map((pointEvent) => ({
      ...pointEvent,
      issuanceCount: pointEvent.issuanceCount ?? 0,
    })),
    count: pointEventCount,
  };
}

export type GetPointIssuanceSummaryType = Awaited<
  ReturnType<typeof getPointIssuanceSummary>
>;
