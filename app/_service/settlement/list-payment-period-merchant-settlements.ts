import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db, merchants } from "@/db";
import { paymentPeriodicMerchantSettlements } from "@/db/schema/payment-settlement";
import { and, desc, eq, like, or } from "drizzle-orm";

type Props = {
  from: string;
  to: string;
  filter?: {
    search?: string;
  };
  merchantId?: string; // ログインユーザーが加盟店の場合は指定
};

/**
 * 精算データを取得する（加盟店別）
 */
export async function listPaymentPeriodMerchantSettlements({
  from,
  to,
  filter = {},
  merchantId,
}: Props) {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック
  if (merchantId) {
    checkUserAccess("merchant", {
      role: "ADMIN",
      user,
      merchantId,
    });
  } else {
    // ユーザーの権限チェック
    checkUserAccess("provider", {
      role: "MEMBER",
      user,
    });
  }

  // 精算データを取得
  const query = db
    .select({
      id: paymentPeriodicMerchantSettlements.id,
      merchantId: paymentPeriodicMerchantSettlements.merchantId,
      merchantName: merchants.name,
      settlementType: paymentPeriodicMerchantSettlements.settlementType,
      settlementAmount: paymentPeriodicMerchantSettlements.settlementAmount,
      status: paymentPeriodicMerchantSettlements.status,
      isManual: paymentPeriodicMerchantSettlements.isManual,
      settlementPeriodFrom:
        paymentPeriodicMerchantSettlements.settlementPeriodFrom,
      settlementPeriodTo: paymentPeriodicMerchantSettlements.settlementPeriodTo,
    })
    .from(paymentPeriodicMerchantSettlements)
    .leftJoin(
      merchants,
      eq(paymentPeriodicMerchantSettlements.merchantId, merchants.id),
    )
    .where(
      and(
        // 精算対象期間
        eq(paymentPeriodicMerchantSettlements.settlementPeriodFrom, from),
        eq(paymentPeriodicMerchantSettlements.settlementPeriodTo, to),
        // キーワード検索
        filter.search
          ? or(
              // 加盟店名
              like(merchants.name, `%${filter.search}%`),
              // 加盟店ID
              like(merchants.id, `%${filter.search}%`),
            )
          : undefined,
        // 精算対象加盟店
        merchantId
          ? eq(paymentPeriodicMerchantSettlements.merchantId, merchantId)
          : undefined,
      ),
    )
    .orderBy(desc(paymentPeriodicMerchantSettlements.settlementPeriodFrom));

  // merchantIdが指定されている場合は1件のみ取得
  const [result, [latestSettlement]] = await db.batch([
    merchantId ? query.limit(1) : query,
    db
      .select({
        settlementPeriodFrom:
          paymentPeriodicMerchantSettlements.settlementPeriodFrom,
        settlementPeriodTo:
          paymentPeriodicMerchantSettlements.settlementPeriodTo,
      })
      .from(paymentPeriodicMerchantSettlements)
      .orderBy(desc(paymentPeriodicMerchantSettlements.settlementPeriodFrom))
      .limit(1),
  ]);

  // 最新の精算期間の一覧であるか
  const isLatestPeriodSettlement = result.some(
    (item) =>
      item.settlementPeriodFrom === latestSettlement?.settlementPeriodFrom &&
      item.settlementPeriodTo === latestSettlement?.settlementPeriodTo,
  );

  return {
    settlements: result,
    isLatestPeriodSettlement, // 最新の精算期間の一覧であるか
  };
}

export type ListPaymentPeriodMerchantSettlementsType = Awaited<
  ReturnType<typeof listPaymentPeriodMerchantSettlements>
>;
