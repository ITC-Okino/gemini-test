import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { DateTime } from "@/core/lib/date";
import { ForbiddenError } from "@/core/lib/exceptions";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { type PageSizeEnum, maxPageSize } from "@/core/types/data-table";
import { db } from "@/db";
import { paymentPeriodicMerchantSettlements } from "@/db/schema/payment-settlement";
import type { PaymentSettlementStatusType } from "@/db/schema/payment-settlement.enum";
import { and, asc, between, count, desc, eq, inArray } from "drizzle-orm";

type Props = {
  merchantId: string;
  page?: number;
  pageSize?: PageSizeEnum;
  filter?: {
    year?: number;
    month?: number;
    status?: PaymentSettlementStatusType[]; // ステータスでのフィルタリング
  };
};
/**
 * 精算一覧を取得する
 */
export async function listPaymentPeriodicMerchantSettlement({
  merchantId,
  page = 0,
  pageSize = 10,
  filter = {},
}: Props) {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック
  checkUserAccess("merchant", {
    role: "ADMIN",
    merchantId,
    user,
  });

  // レコード件数チェック
  if (pageSize > maxPageSize) {
    throw new ForbiddenError("ページサイズが大きすぎます");
  }

  // 精算対象年（未指定の場合は今年）
  const periodYear = filter.year ?? DateTime.now().year;
  const periodMonth = filter.month
    ? String(filter.month).padStart(2, "0")
    : undefined;

  const searchConditions = and(
    // 加盟店で絞り込み
    merchantId
      ? eq(paymentPeriodicMerchantSettlements.merchantId, merchantId)
      : undefined,

    // ステータスでのフィルタリング
    filter.status?.length
      ? inArray(paymentPeriodicMerchantSettlements.status, filter.status)
      : undefined,
    // 年月でのフィルタリング
    periodMonth
      ? between(
          paymentPeriodicMerchantSettlements.settlementPeriodFrom,
          `${periodYear}${periodMonth}01`,
          `${periodYear}${periodMonth}31`,
        )
      : between(
          paymentPeriodicMerchantSettlements.settlementPeriodFrom,
          `${periodYear}0101`,
          `${periodYear}1231`,
        ), // monthが未指定の場合はすべての月が対象
  );

  const [
    paymentPeriodicSettlementList,
    [{ count: settlementCount }],
    [oldestPeriodData],
  ] = await db.batch([
    // 精算一覧
    db
      .select({
        id: paymentPeriodicMerchantSettlements.id,
        settlementPeriodFrom:
          paymentPeriodicMerchantSettlements.settlementPeriodFrom,
        settlementPeriodTo:
          paymentPeriodicMerchantSettlements.settlementPeriodTo,
        status: paymentPeriodicMerchantSettlements.status,
        updatedAt: paymentPeriodicMerchantSettlements.updatedAt,
      })
      .from(paymentPeriodicMerchantSettlements)
      .where(searchConditions)
      .limit(pageSize)
      .offset(page * pageSize)
      .orderBy(desc(paymentPeriodicMerchantSettlements.settlementPeriodFrom)),

    // 精算一覧のレコード件数
    db
      .select({ count: count() })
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
    settlements: paymentPeriodicSettlementList,
    count: settlementCount,
    oldestPeriodFrom: oldestPeriodData
      ? oldestPeriodData.oldestPeriodFrom
      : null,
  };
}

export type ListPaymentPeriodicMerchantSettlementType = Awaited<
  ReturnType<typeof listPaymentPeriodicMerchantSettlement>
>;
