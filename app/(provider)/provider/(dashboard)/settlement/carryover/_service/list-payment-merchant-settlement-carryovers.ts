import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { DateTime } from "@/core/lib/date";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db, merchants } from "@/db";
import { paymentPeriodicMerchantSettlements } from "@/db/schema/payment-settlement";
import { PaymentSettlementStatusEnum } from "@/db/schema/payment-settlement.enum";
import { and, count, desc, eq, gt, gte, like, or } from "drizzle-orm";

type Props = {
  page?: number;
  pageSize?: number;
  filter?: {
    search?: string;
  };
};

/**
 * 繰越残高データを取得する
 */
export async function listPaymentMerchantSettlementCarryovers({
  page = 0,
  pageSize = 10,
  filter = {},
}: Props = {}) {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（自治体管理者のみ）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  const lastMonthDate = DateTime.now()
    .minus({ month: 1 })
    .startOf("month")
    .toFormat("yyyyMMdd");

  // 直近の繰越が発生している加盟店別締め精算データを取得し、精算対象期間を取得
  const newPaymentPeriodicMerchantSettlement = await db
    .select({
      from: paymentPeriodicMerchantSettlements.settlementPeriodFrom,
      to: paymentPeriodicMerchantSettlements.settlementPeriodTo,
    })
    .from(paymentPeriodicMerchantSettlements)
    .where(
      and(
        // ステータスが成功である
        eq(
          paymentPeriodicMerchantSettlements.status,
          PaymentSettlementStatusEnum.SUCCESS,
        ),
        // 繰越が発生している（翌月への繰越が0より大きい）... isManualかどうかはここでは判定しない
        gt(paymentPeriodicMerchantSettlements.nextPeriodCarryoverAmount, 0),
        // 精算対象期間の開始日が先月
        gte(
          paymentPeriodicMerchantSettlements.settlementPeriodFrom,
          lastMonthDate,
        ),
      ),
    )
    .orderBy(desc(paymentPeriodicMerchantSettlements.createdAt))
    .limit(1)
    .get();

  if (!newPaymentPeriodicMerchantSettlement) {
    return {
      period: null,
      carryoverList: [],
      totalCount: 0,
    };
  }

  // 検索条件の構築
  const searchConditions = and(
    // 精算対象期間
    eq(
      paymentPeriodicMerchantSettlements.settlementPeriodFrom,
      newPaymentPeriodicMerchantSettlement.from,
    ),
    eq(
      paymentPeriodicMerchantSettlements.settlementPeriodTo,
      newPaymentPeriodicMerchantSettlement.to,
    ),

    // 繰越が発生している加盟店別締め精算データのみ ... isManualかどうかはここでは判定しない
    gt(paymentPeriodicMerchantSettlements.nextPeriodCarryoverAmount, 0),

    // キーワード検索
    filter.search
      ? or(
          // 加盟店名
          like(merchants.name, `%${filter.search}%`),
          // 加盟店ID
          like(merchants.id, `%${filter.search}%`),
        )
      : undefined,
  );

  // 精算データを取得
  const [carryoverList, [{ count: totalCount }]] = await db.batch([
    db
      .select({
        prevPeriodCarryoverAmount:
          paymentPeriodicMerchantSettlements.prevPeriodCarryoverAmount, // 前期からの繰越額
        nextPeriodCarryoverAmount:
          paymentPeriodicMerchantSettlements.nextPeriodCarryoverAmount, // 翌月への繰越額
        merchant: {
          id: merchants.id,
          name: merchants.name,
        },
      })
      .from(paymentPeriodicMerchantSettlements)
      .innerJoin(
        merchants,
        eq(paymentPeriodicMerchantSettlements.merchantId, merchants.id),
      )
      .where(and(searchConditions))
      .limit(pageSize)
      .offset(page * pageSize)
      .orderBy(desc(paymentPeriodicMerchantSettlements.createdAt)),

    db
      .select({
        count: count(),
      })
      .from(paymentPeriodicMerchantSettlements)
      .innerJoin(
        merchants,
        eq(paymentPeriodicMerchantSettlements.merchantId, merchants.id),
      )
      .where(searchConditions),
  ]);

  return {
    period: {
      from: newPaymentPeriodicMerchantSettlement.from,
      to: newPaymentPeriodicMerchantSettlement.to,
    },
    carryoverList,
    totalCount,
  };
}

export type ListPaymentMerchantSettlementCarryoversType = Awaited<
  ReturnType<typeof listPaymentMerchantSettlementCarryovers>
>;
