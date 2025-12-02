import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db, merchantStores, merchants } from "@/db";
import {
  paymentDailyMerchantStoreSettlements,
  paymentPeriodicMerchantStoreSettlements,
} from "@/db/schema/payment-settlement";
import { and, asc, eq, gte, lte } from "drizzle-orm";
import { notFound } from "next/navigation";

type Props =
  | {
      settlementPeriod: {
        from: string;
        to: string;
      };
      storeId: string;
      merchantId: string;
      loginUserRole: "merchant"; // 関数を実行するログインユーザーののロール
    }
  | {
      settlementPeriod: {
        from: string;
        to: string;
      };
      storeId: string;
      merchantId?: string;
      loginUserRole: "provider"; // 関数を実行するログインユーザーのロール
    };

/**
 * 店舗の精算データを取得する
 */
export async function listPaymentDailyMerchantStoreSettlements({
  settlementPeriod,
  storeId,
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

  // 精算データと店舗情報を並列で取得
  const [
    paymentDailyStoreSettlementList,
    [store],
    paymentPeriodicMerchantStoreSettlementList,
  ] = await db.batch([
    // 日別精算データ
    db
      .select({
        id: paymentDailyMerchantStoreSettlements.id,
        settlementDate: paymentDailyMerchantStoreSettlements.settlementDate,
        chargeAmount: paymentDailyMerchantStoreSettlements.chargeAmount,
        chargeFee: paymentDailyMerchantStoreSettlements.chargeFee,
        chargeFeeConsumptionTax:
          paymentDailyMerchantStoreSettlements.chargeFeeConsumptionTax,
        chargeCancelAmount:
          paymentDailyMerchantStoreSettlements.chargeCancelAmount,
        chargeCancelFee: paymentDailyMerchantStoreSettlements.chargeCancelFee,
        chargeCancelFeeConsumptionTax:
          paymentDailyMerchantStoreSettlements.chargeCancelFeeConsumptionTax,
        paymentAmount: paymentDailyMerchantStoreSettlements.paymentAmount,
        paymentFee: paymentDailyMerchantStoreSettlements.paymentFee,
        paymentFeeConsumptionTax:
          paymentDailyMerchantStoreSettlements.paymentFeeConsumptionTax,
        paymentCancelAmount:
          paymentDailyMerchantStoreSettlements.paymentCancelAmount,
        paymentCancelFee: paymentDailyMerchantStoreSettlements.paymentCancelFee,
        paymentCancelFeeConsumptionTax:
          paymentDailyMerchantStoreSettlements.paymentCancelFeeConsumptionTax,
        pointPaymentAmount:
          paymentDailyMerchantStoreSettlements.pointPaymentAmount,
        pointPaymentFee: paymentDailyMerchantStoreSettlements.pointPaymentFee,
        pointPaymentCancelAmount:
          paymentDailyMerchantStoreSettlements.pointPaymentCancelAmount,
        pointPaymentCancelFee:
          paymentDailyMerchantStoreSettlements.pointPaymentCancelFee,
        pointRewardIssueCount:
          paymentDailyMerchantStoreSettlements.pointRewardIssueCount,
        pointRewardUsageCount:
          paymentDailyMerchantStoreSettlements.pointRewardUsageCount,
        pointRewardUsageAmount:
          paymentDailyMerchantStoreSettlements.pointRewardUsageAmount,
        pointRewardUsageConsumptionTax:
          paymentDailyMerchantStoreSettlements.pointRewardUsageConsumptionTax,
      })
      .from(paymentDailyMerchantStoreSettlements)
      .where(
        and(
          // 対象店舗の日別精算データであること
          eq(paymentDailyMerchantStoreSettlements.merchantStoreId, storeId),
          // 対象精算日が精算期間と一致すること
          gte(
            paymentDailyMerchantStoreSettlements.settlementDate,
            settlementPeriod.from,
          ),
          lte(
            paymentDailyMerchantStoreSettlements.settlementDate,
            settlementPeriod.to,
          ),
        ),
      )
      .orderBy(asc(paymentDailyMerchantStoreSettlements.settlementDate)),

    // 店舗情報を取得
    db
      .select({
        id: merchantStores.id,
        name: merchantStores.name,
        merchant: {
          id: merchants.id,
          name: merchants.name,
        },
      })
      .from(merchantStores)
      .innerJoin(merchants, eq(merchantStores.merchantId, merchants.id))
      .where(eq(merchantStores.id, storeId))
      .limit(1),

    // 加盟店別締め精算データ
    db
      .select({
        id: paymentPeriodicMerchantStoreSettlements.id,
        settlementType: paymentPeriodicMerchantStoreSettlements.settlementType,
        chargeAmount: paymentPeriodicMerchantStoreSettlements.chargeAmount,
        chargeFee: paymentPeriodicMerchantStoreSettlements.chargeFee,
        chargeFeeConsumptionTax:
          paymentPeriodicMerchantStoreSettlements.chargeFeeConsumptionTax,
        chargeCancelAmount:
          paymentPeriodicMerchantStoreSettlements.chargeCancelAmount,
        chargeCancelFee:
          paymentPeriodicMerchantStoreSettlements.chargeCancelFee,
        chargeCancelFeeConsumptionTax:
          paymentPeriodicMerchantStoreSettlements.chargeCancelFeeConsumptionTax,
        paymentAmount: paymentPeriodicMerchantStoreSettlements.paymentAmount,
        paymentFee: paymentPeriodicMerchantStoreSettlements.paymentFee,
        paymentFeeConsumptionTax:
          paymentPeriodicMerchantStoreSettlements.paymentFeeConsumptionTax,
        paymentCancelAmount:
          paymentPeriodicMerchantStoreSettlements.paymentCancelAmount,
        paymentCancelFee:
          paymentPeriodicMerchantStoreSettlements.paymentCancelFee,
        paymentCancelFeeConsumptionTax:
          paymentPeriodicMerchantStoreSettlements.paymentCancelFeeConsumptionTax,
        pointPaymentAmount:
          paymentPeriodicMerchantStoreSettlements.pointPaymentAmount,
        pointPaymentFee:
          paymentPeriodicMerchantStoreSettlements.pointPaymentFee,
        pointPaymentCancelAmount:
          paymentPeriodicMerchantStoreSettlements.pointPaymentCancelAmount,
        pointPaymentCancelFee:
          paymentPeriodicMerchantStoreSettlements.pointPaymentCancelFee,
        pointRewardIssueCount:
          paymentPeriodicMerchantStoreSettlements.pointRewardIssueCount,
        pointRewardUsageCount:
          paymentPeriodicMerchantStoreSettlements.pointRewardUsageCount,
        pointRewardUsageAmount:
          paymentPeriodicMerchantStoreSettlements.pointRewardUsageAmount,
        pointRewardUsageConsumptionTax:
          paymentPeriodicMerchantStoreSettlements.pointRewardUsageConsumptionTax,
      })
      .from(paymentPeriodicMerchantStoreSettlements)
      .where(
        and(
          eq(paymentPeriodicMerchantStoreSettlements.merchantStoreId, storeId),
          eq(
            paymentPeriodicMerchantStoreSettlements.settlementPeriodFrom,
            settlementPeriod.from,
          ),
          eq(
            paymentPeriodicMerchantStoreSettlements.settlementPeriodTo,
            settlementPeriod.to,
          ),
        ),
      )
      .limit(1),
  ]);

  if (!store) {
    notFound();
  }

  return {
    store: {
      id: storeId,
      name: store.name,
    },
    merchant: {
      id: store.merchant.id,
      name: store.merchant.name,
    },
    settlementItems: paymentDailyStoreSettlementList,
    paymentPeriodicMerchantStoreSettlement:
      paymentPeriodicMerchantStoreSettlementList[0],
  };
}

export type ListPaymentDailyMerchantStoreSettlementsType = Awaited<
  ReturnType<typeof listPaymentDailyMerchantStoreSettlements>
>;
