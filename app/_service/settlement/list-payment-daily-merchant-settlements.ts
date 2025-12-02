import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db, merchants } from "@/db";
import {
  paymentDailyMerchantSettlements,
  paymentPeriodicMerchantSettlements,
} from "@/db/schema/payment-settlement";

import { and, asc, eq, gte, lte } from "drizzle-orm";
import { notFound } from "next/navigation";

type Props = {
  settlementPeriod: {
    from: string;
    to: string;
  };
  merchantId: string; // 精算対象の加盟店ID
  loginUserRole: "provider" | "merchant"; // 関数を実行するログインユーザーのロール
};

/**
 * 加盟店の日別精算データを取得する
 */
export async function listPaymentDailyMerchantSettlements({
  settlementPeriod,
  merchantId,
  loginUserRole,
}: Props) {
  const user = await checkCurrentUser();

  if (loginUserRole === "provider") {
    // ユーザーの権限チェック（自治体管理者のみ）
    checkUserAccess("provider", {
      role: "MEMBER",
      user,
    });
  } else {
    // ユーザーの権限チェック（自治体管理者のみ）
    checkUserAccess("merchant", {
      role: "ADMIN",
      user,
      merchantId,
    });
  }

  // 精算データと加盟店名を並列で取得
  const [
    paymentDailyMerchantSettlementList,
    [paymentPeriodicMerchantSettlement],
    [merchant],
  ] = await db.batch([
    db
      // 日別精算データ
      .select({
        id: paymentDailyMerchantSettlements.id,
        settlementType: paymentDailyMerchantSettlements,
        settlementDate: paymentDailyMerchantSettlements.settlementDate,
        chargeAmount: paymentDailyMerchantSettlements.chargeAmount,
        chargeFee: paymentDailyMerchantSettlements.chargeFee,
        chargeFeeConsumptionTax:
          paymentDailyMerchantSettlements.chargeFeeConsumptionTax,
        chargeCancelAmount: paymentDailyMerchantSettlements.chargeCancelAmount,
        chargeCancelFee: paymentDailyMerchantSettlements.chargeCancelFee,
        chargeCancelFeeConsumptionTax:
          paymentDailyMerchantSettlements.chargeCancelFeeConsumptionTax,
        paymentAmount: paymentDailyMerchantSettlements.paymentAmount,
        paymentFee: paymentDailyMerchantSettlements.paymentFee,
        paymentFeeConsumptionTax:
          paymentDailyMerchantSettlements.paymentFeeConsumptionTax,
        paymentCancelAmount:
          paymentDailyMerchantSettlements.paymentCancelAmount,
        paymentCancelFee: paymentDailyMerchantSettlements.paymentCancelFee,
        paymentCancelFeeConsumptionTax:
          paymentDailyMerchantSettlements.paymentCancelFeeConsumptionTax,
        pointPaymentAmount: paymentDailyMerchantSettlements.pointPaymentAmount,
        pointPaymentFee: paymentDailyMerchantSettlements.pointPaymentFee,
        pointPaymentCancelAmount:
          paymentDailyMerchantSettlements.pointPaymentCancelAmount,
        pointPaymentCancelFee:
          paymentDailyMerchantSettlements.pointPaymentCancelFee,
        pointRewardIssueCount:
          paymentDailyMerchantSettlements.pointRewardIssueCount,
        pointRewardUsageCount:
          paymentDailyMerchantSettlements.pointRewardUsageCount,
        pointRewardUsageAmount:
          paymentDailyMerchantSettlements.pointRewardUsageAmount,
        pointRewardUsageConsumptionTax:
          paymentDailyMerchantSettlements.pointRewardUsageConsumptionTax,
      })
      .from(paymentDailyMerchantSettlements)
      .where(
        and(
          // 対象加盟店の加盟店別日別精算データであること
          eq(paymentDailyMerchantSettlements.merchantId, merchantId),
          // 対象精算期間が精算期間と一致すること
          gte(
            paymentDailyMerchantSettlements.settlementDate,
            settlementPeriod.from,
          ),
          lte(
            paymentDailyMerchantSettlements.settlementDate,
            settlementPeriod.to,
          ),
        ),
      )
      .orderBy(asc(paymentDailyMerchantSettlements.settlementDate)),

    // 加盟店別締め精算データ
    db
      .select({
        id: paymentPeriodicMerchantSettlements.id,
        settlementType: paymentPeriodicMerchantSettlements.settlementType,
        settlementAmount: paymentPeriodicMerchantSettlements.settlementAmount,
        chargeAmount: paymentPeriodicMerchantSettlements.chargeAmount,
        chargeFee: paymentPeriodicMerchantSettlements.chargeFee,
        chargeFeeConsumptionTax:
          paymentPeriodicMerchantSettlements.chargeFeeConsumptionTax,
        chargeCancelAmount:
          paymentPeriodicMerchantSettlements.chargeCancelAmount,
        chargeCancelFee: paymentPeriodicMerchantSettlements.chargeCancelFee,
        chargeCancelFeeConsumptionTax:
          paymentPeriodicMerchantSettlements.chargeCancelFeeConsumptionTax,
        paymentAmount: paymentPeriodicMerchantSettlements.paymentAmount,
        paymentFee: paymentPeriodicMerchantSettlements.paymentFee,
        paymentFeeConsumptionTax:
          paymentPeriodicMerchantSettlements.paymentFeeConsumptionTax,
        paymentCancelAmount:
          paymentPeriodicMerchantSettlements.paymentCancelAmount,
        paymentCancelFee: paymentPeriodicMerchantSettlements.paymentCancelFee,
        paymentCancelFeeConsumptionTax:
          paymentPeriodicMerchantSettlements.paymentCancelFeeConsumptionTax,
        pointPaymentAmount:
          paymentPeriodicMerchantSettlements.pointPaymentAmount,
        pointPaymentFee: paymentPeriodicMerchantSettlements.pointPaymentFee,
        pointPaymentCancelAmount:
          paymentPeriodicMerchantSettlements.pointPaymentCancelAmount,
        pointPaymentCancelFee:
          paymentPeriodicMerchantSettlements.pointPaymentCancelFee,
        pointRewardIssueCount:
          paymentPeriodicMerchantSettlements.pointRewardIssueCount,
        pointRewardUsageCount:
          paymentPeriodicMerchantSettlements.pointRewardUsageCount,
        pointRewardUsageAmount:
          paymentPeriodicMerchantSettlements.pointRewardUsageAmount,
        pointRewardUsageConsumptionTax:
          paymentPeriodicMerchantSettlements.pointRewardUsageConsumptionTax,
      })
      .from(paymentPeriodicMerchantSettlements)
      .where(
        and(
          // 対象加盟店の加盟店別締め精算データであること
          eq(paymentPeriodicMerchantSettlements.merchantId, merchantId),
          // 対象精算期間が精算期間と一致すること
          eq(
            paymentPeriodicMerchantSettlements.settlementPeriodFrom,
            settlementPeriod.from,
          ),
          eq(
            paymentPeriodicMerchantSettlements.settlementPeriodTo,
            settlementPeriod.to,
          ),
        ),
      )
      .limit(1),

    // 加盟店
    db
      .select({
        id: merchants.id,
        name: merchants.name,
      })
      .from(merchants)
      .where(eq(merchants.id, merchantId))
      .limit(1),
  ]);

  if (!merchant) {
    notFound();
  }

  if (!paymentPeriodicMerchantSettlement) {
    notFound();
  }

  return {
    merchant: merchant,
    paymentPeriodicMerchantSettlement: paymentPeriodicMerchantSettlement,
    settlementItems: paymentDailyMerchantSettlementList,
  };
}

export type ListPaymentDailyMerchantSettlementsType = Awaited<
  ReturnType<typeof listPaymentDailyMerchantSettlements>
>;
