import { siteConfig } from "@/app/_config/site-config";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db, merchants } from "@/db";
import { paymentPeriodicMerchantSettlements } from "@/db/schema/payment-settlement";
import { and, eq, gt, gte, or } from "drizzle-orm";
import { forbidden } from "next/navigation";

/**
 * 対象加盟店の加盟店別締め精算データ取得
 */
export async function getPaymentPeriodicMerchantSettlements({
  paymentPeriodicMerchantSettlementId,
}: {
  paymentPeriodicMerchantSettlementId: string;
}) {
  const user = await checkCurrentUser();

  const isProviderMember = checkUserAccess("provider", {
    role: "MEMBER",
    user,
    returnType: "boolean",
  });

  // ログインユーザーが自治体管理者または加盟店管理者であるかチェック
  if (!isProviderMember && !user.merchantMember) {
    forbidden();
  }

  const periodicPaymentCarryoverThreshold = Number(
    siteConfig.provider.settlement.periodicPaymentCarryoverThreshold,
  );

  const result = await db
    .select({
      settlementPeriodFrom:
        paymentPeriodicMerchantSettlements.settlementPeriodFrom, // 精算対象開始日
      settlementPeriodTo: paymentPeriodicMerchantSettlements.settlementPeriodTo, // 精算対象終了日
      issueNumber: paymentPeriodicMerchantSettlements.issueNumber,
      updatedAt: paymentPeriodicMerchantSettlements.updatedAt, // 発行日（更新日）
      // 精算
      settlementType: paymentPeriodicMerchantSettlements.settlementType, // 精算種別
      settlementAmount: paymentPeriodicMerchantSettlements.settlementAmount, // 精算金額
      settlementPaymentAmount:
        paymentPeriodicMerchantSettlements.settlementPaymentAmount, // 支払金額
      settlementBillingAmount:
        paymentPeriodicMerchantSettlements.settlementBillingAmount, // 請求金額
      prevPeriodCarryoverAmount:
        paymentPeriodicMerchantSettlements.prevPeriodCarryoverAmount, // 支払金額前期間繰越し
      nextPeriodCarryoverAmount:
        paymentPeriodicMerchantSettlements.nextPeriodCarryoverAmount, // 支払金額翌期間繰越し
      // 内訳
      chargeAmount: paymentPeriodicMerchantSettlements.chargeAmount, // チャージ金額
      chargeFee: paymentPeriodicMerchantSettlements.chargeFee, // チャージ手数料
      chargeFeeConsumptionTax:
        paymentPeriodicMerchantSettlements.chargeFeeConsumptionTax, // チャージ手数料消費税
      chargeCancelAmount: paymentPeriodicMerchantSettlements.chargeCancelAmount, // チャージ取消金額
      chargeCancelFee: paymentPeriodicMerchantSettlements.chargeCancelFee, // チャージ取消手数料
      chargeCancelFeeConsumptionTax:
        paymentPeriodicMerchantSettlements.chargeCancelFeeConsumptionTax, // チャージ取消手数料消費税
      paymentAmount: paymentPeriodicMerchantSettlements.paymentAmount, // 決済金額
      paymentFee: paymentPeriodicMerchantSettlements.paymentFee, // 決済手数料
      paymentFeeConsumptionTax:
        paymentPeriodicMerchantSettlements.paymentFeeConsumptionTax, // 決済手数料消費税
      paymentCancelAmount:
        paymentPeriodicMerchantSettlements.paymentCancelAmount, // 決済取消金額
      paymentCancelFee: paymentPeriodicMerchantSettlements.paymentCancelFee, // 決済取消手数料
      paymentCancelFeeConsumptionTax:
        paymentPeriodicMerchantSettlements.paymentCancelFeeConsumptionTax, // 決済取消手数料消費税
      pointPaymentAmount: paymentPeriodicMerchantSettlements.pointPaymentAmount, // ポイント決済金額
      pointPaymentFee: paymentPeriodicMerchantSettlements.pointPaymentFee, // ポイント決済手数料
      pointPaymentCancelAmount:
        paymentPeriodicMerchantSettlements.pointPaymentCancelAmount, // ポイント決済取消金額
      pointPaymentCancelFee:
        paymentPeriodicMerchantSettlements.pointPaymentCancelFee, // ポイント決済取消手数料
      pointRewardUsageCount:
        paymentPeriodicMerchantSettlements.pointRewardUsageCount, // ポイント交換商品（表示型）利用件数
      pointRewardUsageAmount:
        paymentPeriodicMerchantSettlements.pointRewardUsageAmount, // ポイント交換商品（表示型）利用金額
      pointRewardUsageConsumptionTax:
        paymentPeriodicMerchantSettlements.pointRewardUsageConsumptionTax, // ポイント交換商品（表示型）利用金額消費税

      // 加盟店
      merchant: {
        id: merchants.id, // 加盟店ID
        name: merchants.name, // 加盟店名
      },
    })
    .from(paymentPeriodicMerchantSettlements)
    .innerJoin(
      merchants,
      eq(paymentPeriodicMerchantSettlements.merchantId, merchants.id),
    )
    .where(
      and(
        eq(
          paymentPeriodicMerchantSettlements.id,
          paymentPeriodicMerchantSettlementId,
        ), // 対象締め精算データであること
        eq(paymentPeriodicMerchantSettlements.status, "SUCCESS"), // 成功したデータであること

        // 請求額が0円以上か支払い金額が1000円以上であること
        or(
          and(
            eq(paymentPeriodicMerchantSettlements.settlementType, "BILLING"), // 請求精算
            gt(paymentPeriodicMerchantSettlements.settlementAmount, 0), // 請求金額が0円より大きい
          ),
          and(
            eq(paymentPeriodicMerchantSettlements.settlementType, "PAYMENT"), // 支払精算
            gte(
              paymentPeriodicMerchantSettlements.settlementAmount,
              periodicPaymentCarryoverThreshold,
            ), // 精算金額が最低支払い金額以上
          ),
        ),

        // ログインユーザーが加盟店メンバーの場合は、精算対象の加盟店と一致すること
        user.merchantMember
          ? eq(
              paymentPeriodicMerchantSettlements.merchantId,
              user.merchantMember.merchant.id,
            )
          : undefined,
      ),
    )
    .limit(1)
    .get();

  if (!result) {
    throw new Error("締め精算データが存在しません");
  }

  // 加盟店管理者の場合、精算対象の加盟店と一致すること
  if (
    !isProviderMember &&
    user.merchantMember?.merchant.id !== result.merchant.id
  ) {
    forbidden();
  }

  return {
    updatedAt: result.updatedAt,
    settlementPeriodFrom: result.settlementPeriodFrom,
    settlementPeriodTo: result.settlementPeriodTo,
    issueNumber: result.issueNumber,
    /** 精算 */
    settlementType: result.settlementType,
    settlementAmount: result.settlementAmount,
    settlementPaymentAmount: result.settlementPaymentAmount,
    settlementBillingAmount: result.settlementBillingAmount,
    prevPeriodCarryoverAmount: result.prevPeriodCarryoverAmount,
    nextPeriodCarryoverAmount: result.nextPeriodCarryoverAmount,
    /** 内訳 */
    // チャージ
    chargeAmount: result.chargeAmount - result.chargeCancelAmount, // チャージ金額 - チャージ取消金額
    chargeFee: result.chargeFee - result.chargeCancelFee, // チャージ手数料 - チャージ取消手数料
    chargeFeeConsumptionTax:
      result.chargeFeeConsumptionTax - result.chargeCancelFeeConsumptionTax, // チャージ手数料消費税 - チャージ取消手数料消費税
    // 決済
    paymentAmount: result.paymentAmount - result.paymentCancelAmount, // 決済金額 - 決済取消金額
    paymentFee: result.paymentFee - result.paymentCancelFee, // 決済手数料 - 決済取消手数料
    paymentFeeConsumptionTax:
      result.paymentFeeConsumptionTax - result.paymentCancelFeeConsumptionTax, // 決済手数料消費税 - 決済取消手数料消費税
    // ポイント決済
    pointPaymentAmount:
      result.pointPaymentAmount - result.pointPaymentCancelAmount, // ポイント決済金額 - ポイント決済取消金額
    pointPaymentFee: result.pointPaymentFee - result.pointPaymentCancelFee, // ポイント決済手数料 - ポイント決済取消手数料
    // クーポン・体験
    pointRewardUsageCount: result.pointRewardUsageCount, // ポイント交換商品（表示型）利用件数
    pointRewardUsageAmount: result.pointRewardUsageAmount, // ポイント交換商品（表示型）利用金額
    pointRewardUsageConsumptionTax: result.pointRewardUsageConsumptionTax, // ポイント交換商品（表示型）利用金額消費税

    /** 加盟店 */
    merchant: {
      name: result.merchant.name, // 加盟店名
    },
  };
}

// 戻り値の型
export type GetPaymentPeriodicMerchantSettlementsType = Awaited<
  ReturnType<typeof getPaymentPeriodicMerchantSettlements>
>;
