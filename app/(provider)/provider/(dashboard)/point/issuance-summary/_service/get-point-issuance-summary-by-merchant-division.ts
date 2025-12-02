import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { maxSearchDays } from "@/core/lib/date/constants";
import { validateDateRange } from "@/core/lib/date/validate-date-ranges";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { type PageSizeEnum, maxPageSize } from "@/core/types/data-table";
import { db, merchants, payments, pointEvents, providerDivisions } from "@/db";
import { PaymentTypeEnum, ProcessStatusEnum } from "@/db/enum";
import { PointEventApplicationStatusEnum } from "@/db/schema/point.enum";
import {
  and,
  between,
  count,
  desc,
  eq,
  gte,
  inArray,
  isNotNull,
  isNull,
  like,
  lte,
  or,
  sql,
} from "drizzle-orm";

/**
 * 加盟店・部門別の検索条件を構築する
 */
function buildSearchConditions({
  search,
}: {
  search?: string;
}) {
  return search
    ? or(
        like(merchants.name, `%${search}%`),
        like(providerDivisions.name, `%${search}%`),
      )
    : undefined;
}

/**
 * 加盟店・部門別の基本条件を構築する
 */
function buildBaseConditions({
  from,
  to,
  sponsor,
}: {
  from: Date;
  to: Date;
  sponsor?: string[];
}) {
  return and(
    // 日付条件（フィルター期間内に開催されているポイントイベントを取得）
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

    // 加盟店IDまたは部門IDが存在する場合のみ集計対象とする
    or(
      isNotNull(pointEvents.merchantId),
      isNotNull(pointEvents.providerDivisionId),
    ),

    // 主催フィルター条件
    sponsor
      ? or(
          inArray(pointEvents.merchantId, sponsor),
          inArray(pointEvents.providerDivisionId, sponsor),
        )
      : undefined,
  );
}

/**
 * 加盟店・部門別の支払い条件を構築する
 */
function buildPaymentConditions({
  from,
  to,
  baseConditions,
  searchCondition,
}: {
  from: Date;
  to: Date;
  baseConditions: ReturnType<typeof and>;
  searchCondition?: ReturnType<typeof or>;
}) {
  return and(
    // フィルター期間内のポイント発行のみを集計する
    between(payments.tranAt, from, to),
    eq(payments.status, ProcessStatusEnum.SUCCESS),
    eq(payments.type, PaymentTypeEnum.POINT_EVENT),
    baseConditions,
    searchCondition,
  );
}

/**
 * 加盟店・部門別のポイント発行集計を取得する
 */
export async function getPointIssuanceSummaryByMerchantDivision({
  page = 0,
  pageSize = 10,
  filter,
}: {
  page?: number;
  pageSize?: PageSizeEnum;
  filter: {
    // キーワード検索
    search?: string;
    // 主催フィルター
    sponsor?: string[];
    // ポイントイベントの開催期間フィルター
    from: Date;
    to: Date;
  };
}) {
  const { from, to, search, sponsor } = filter;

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

  // 期間フィルターのバリデーション
  validateDateRange({
    from: filter.from,
    to: filter.to,
    maxSearchDays: maxSearchDays,
  });

  // 検索条件を構築
  const searchCondition = buildSearchConditions({ search });
  const baseConditions = buildBaseConditions({ from, to, sponsor });

  // 加盟店・部門別の付与ポイント数を集計するサブクエリ
  const issuanceCountSubquery = db
    .select({
      merchantId: pointEvents.merchantId,
      providerDivisionId: pointEvents.providerDivisionId,
      count: sql<number>`SUM(${payments.price})`.as("number"),
    })
    .from(payments)
    .innerJoin(pointEvents, eq(payments.pointEventId, pointEvents.id))
    .where(
      buildPaymentConditions({
        from,
        to,
        baseConditions,
        searchCondition: undefined, // サブクエリでは検索条件は不要
      }),
    )
    .groupBy(pointEvents.merchantId, pointEvents.providerDivisionId)
    .as("issuanceCount");

  // データの取得と全件数の取得を並列で行う
  const [summaryList, [{ count: summaryCount }], [{ totalIssuance }]] =
    await db.batch([
      // 集計一覧の取得
      db
        .select({
          merchantName: merchants.name,
          providerDivisionName: providerDivisions.name,
          issuanceCount: issuanceCountSubquery.count,
        })
        .from(issuanceCountSubquery)
        .leftJoin(merchants, eq(issuanceCountSubquery.merchantId, merchants.id))
        .leftJoin(
          providerDivisions,
          eq(issuanceCountSubquery.providerDivisionId, providerDivisions.id),
        )
        .where(searchCondition)
        .limit(pageSize)
        .offset(page * pageSize)
        .orderBy(desc(issuanceCountSubquery.count)),

      // 集計一覧の件数取得
      db
        .select({ count: count() })
        .from(issuanceCountSubquery)
        .leftJoin(merchants, eq(issuanceCountSubquery.merchantId, merchants.id))
        .leftJoin(
          providerDivisions,
          eq(issuanceCountSubquery.providerDivisionId, providerDivisions.id),
        )
        .where(searchCondition),

      // 全体の付与数合計取得
      db
        .select({
          totalIssuance:
            sql<number>`COALESCE(SUM(${payments.price}), 0)`.mapWith(
              (value) => Number(value) || 0,
            ),
        })
        .from(payments)
        .innerJoin(pointEvents, eq(payments.pointEventId, pointEvents.id))
        .leftJoin(merchants, eq(pointEvents.merchantId, merchants.id))
        .leftJoin(
          providerDivisions,
          eq(pointEvents.providerDivisionId, providerDivisions.id),
        )
        .where(
          buildPaymentConditions({
            from,
            to,
            baseConditions,
            searchCondition,
          }),
        ),
    ]);

  return {
    summary: {
      totalIssuance,
    },
    summaries: summaryList.map((summary) => ({
      sponsor: summary.merchantName ?? summary.providerDivisionName,
      issuanceCount: summary.issuanceCount ?? 0,
    })),
    count: summaryCount,
  };
}

export type GetPointIssuanceSummaryByMerchantDivisionType = Awaited<
  ReturnType<typeof getPointIssuanceSummaryByMerchantDivision>
>;
