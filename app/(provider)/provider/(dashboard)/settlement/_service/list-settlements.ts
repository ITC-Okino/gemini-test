import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { ForbiddenError } from "@/core/lib/exceptions";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { type PageSizeEnum, maxPageSize } from "@/core/types/data-table";
import { db } from "@/db";
import { paymentPeriodicMerchantSettlements } from "@/db/schema/payment-settlement";
import {
  PaymentSettlementStatusEnum,
  type PaymentSettlementStatusType,
} from "@/db/schema/payment-settlement.enum";
import { and, asc, between, count, desc, inArray, or, sql } from "drizzle-orm";

/**
 * 精算一覧を取得する
 */
export async function listSettlements({
  page = 0,
  pageSize = 10,
  filter = {},
}: {
  page?: number; // ページ番号。未指定の場合は0
  pageSize?: PageSizeEnum; // 1ページあたりの件数。未指定の場合は10
  filter?: {
    year?: number;
    month?: number;
    status?: PaymentSettlementStatusType[]; // ステータスでのフィルタリング
  };
} = {}) {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（自治体管理者のみ）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  // レコード件数チェック
  if (pageSize > maxPageSize) {
    throw new ForbiddenError("ページサイズが大きすぎます");
  }

  // 月のフィルタリング
  const monthFilter = filter.month
    ? String(filter.month).padStart(2, "0")
    : null;

  // 検索条件
  const searchConditions = and(
    // ステータスでのフィルタリング
    filter.status?.length
      ? inArray(paymentPeriodicMerchantSettlements.status, filter.status)
      : undefined,

    // 年月でのフィルタリング
    filter.month
      ? or(
          between(
            paymentPeriodicMerchantSettlements.settlementPeriodFrom,
            `${filter.year}${monthFilter}01`,
            `${filter.year}${monthFilter}31`,
          ),
          between(
            paymentPeriodicMerchantSettlements.settlementPeriodTo,
            `${filter.year}${monthFilter}01`,
            `${filter.year}${monthFilter}31`,
          ),
        )
      : or(
          between(
            paymentPeriodicMerchantSettlements.settlementPeriodFrom,
            `${filter.year}0101`,
            `${filter.year}1231`,
          ),
          between(
            paymentPeriodicMerchantSettlements.settlementPeriodTo,
            `${filter.year}0101`,
            `${filter.year}1231`,
          ),
        ),
  );

  const [
    paymentPeriodicSettlementList,
    [paymentPeriodicSettlementCount],
    [oldestPeriodData],
  ] = await db.batch([
    // 精算一覧
    db
      .select({
        settlementPeriodFrom:
          paymentPeriodicMerchantSettlements.settlementPeriodFrom,
        settlementPeriodTo:
          paymentPeriodicMerchantSettlements.settlementPeriodTo,
        processingCount: sql<number>`sum(CASE WHEN ${paymentPeriodicMerchantSettlements.status} = ${PaymentSettlementStatusEnum.PROCESSING} THEN 1 ELSE 0 END)`,
        failedCount: sql<number>`sum(CASE WHEN ${paymentPeriodicMerchantSettlements.status} = ${PaymentSettlementStatusEnum.FAILED} THEN 1 ELSE 0 END)`,
      })
      .from(paymentPeriodicMerchantSettlements)
      .where(searchConditions)
      .limit(pageSize)
      .offset(page * pageSize)
      .groupBy(
        paymentPeriodicMerchantSettlements.settlementPeriodFrom,
        paymentPeriodicMerchantSettlements.settlementPeriodTo,
      )
      .orderBy(desc(paymentPeriodicMerchantSettlements.settlementPeriodFrom)),

    // 精算一覧のレコード件数
    db
      .select({
        totalCount: count(),
        processingCount: sql<number>`sum(CASE WHEN ${paymentPeriodicMerchantSettlements.status} = ${PaymentSettlementStatusEnum.PROCESSING} THEN 1 ELSE 0 END)`,
        failedCount: sql<number>`sum(CASE WHEN ${paymentPeriodicMerchantSettlements.status} = ${PaymentSettlementStatusEnum.FAILED} THEN 1 ELSE 0 END)`,
      })
      .from(paymentPeriodicMerchantSettlements)
      .where(searchConditions),

    // 最も古い精算データの年月
    db
      .select({
        oldestPeriodFrom:
          paymentPeriodicMerchantSettlements.settlementPeriodFrom,
      })
      .from(paymentPeriodicMerchantSettlements)
      .orderBy(asc(paymentPeriodicMerchantSettlements.settlementPeriodFrom))
      .limit(1),
  ]);

  return {
    settlements: paymentPeriodicSettlementList.map((settlement) => ({
      settlementPeriodFrom: settlement.settlementPeriodFrom,
      settlementPeriodTo: settlement.settlementPeriodTo,
      status:
        settlement.processingCount > 0
          ? PaymentSettlementStatusEnum.PROCESSING
          : settlement.failedCount > 0
            ? PaymentSettlementStatusEnum.FAILED
            : PaymentSettlementStatusEnum.SUCCESS,
    })),
    totalCount: paymentPeriodicSettlementCount?.totalCount ?? 0,
    failedCount: paymentPeriodicSettlementCount?.failedCount ?? 0,
    processingCount: paymentPeriodicSettlementCount?.processingCount ?? 0,
    oldestPeriodFrom: oldestPeriodData?.oldestPeriodFrom ?? null,
  };
}

export type ListSettlementsType = Awaited<ReturnType<typeof listSettlements>>;
