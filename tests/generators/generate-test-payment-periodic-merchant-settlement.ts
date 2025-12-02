import { DateTime } from "@/core/lib/date";
import { db } from "@/db";
import { paymentPeriodicMerchantSettlements } from "@/db/schema/payment-settlement";
import {
  PaymentSettlementStatusEnum,
  type PaymentSettlementStatusType,
  type PaymentSettlementType,
  PaymentSettlementTypeEnum,
} from "@/db/schema/payment-settlement.enum";
import { seed } from "@ngneat/falso";

/**
 * テスト用の加盟店月締め精算データを生成する関数のパラメーター
 */
export interface GenerateTestPaymentPeriodicMerchantSettlementProps {
  seed?: string;
  createdAt?: Date;
  settlementDate?: string;
  status?: PaymentSettlementStatusType;
  settlementType?: PaymentSettlementType;
  merchantId?: string;
  chargeCount?: number;
  chargeAmount?: number;
  chargeFee?: number;
  chargeFeeConsumptionTax?: number;
  chargeCancelCount?: number;
  chargeCancelAmount?: number;
  chargeCancelFee?: number;
  chargeCancelFeeConsumptionTax?: number;
  paymentCount?: number;
  paymentAmount?: number;
  paymentFee?: number;
  paymentFeeConsumptionTax?: number;
  paymentCancelCount?: number;
  paymentCancelAmount?: number;
  paymentCancelFee?: number;
  paymentCancelFeeConsumptionTax?: number;
  pointPaymentCount?: number;
  pointPaymentAmount?: number;
  pointPaymentFee?: number;
  pointPaymentCancelCount?: number;
  pointPaymentCancelAmount?: number;
  pointPaymentCancelFee?: number;
  pointRewardIssueCount?: number;
  pointRewardUsageCount?: number;
  pointRewardUsageAmount?: number;
  /** @deprecated クーポン・体験は非課税のため常に0 */
  pointRewardUsageConsumptionTax?: number;
  settlementAmount?: number;
  settlementPaymentAmount?: number;
  settlementBillingAmount?: number;
  prevPeriodCarryoverAmount?: number;
  nextPeriodCarryoverAmount?: number;
  isManual?: boolean;
}

/**
 * テスト用の加盟店月締め精算データを生成する
 */
export async function generateTestPaymentPeriodicMerchantSettlement(
  props: GenerateTestPaymentPeriodicMerchantSettlementProps,
) {
  if (props.seed) {
    seed(props.seed);
  }

  const now = DateTime.now();
  const settlementDate = props.settlementDate ?? now.toFormat("yyyyMM");
  const date = DateTime.fromFormat(settlementDate, "yyyyMM");

  const settlementPeriodFrom = date.startOf("month").toFormat("yyyyMMdd");
  const settlementPeriodTo = date.endOf("month").toFormat("yyyyMMdd");

  if (!props.merchantId) {
    throw new Error("merchantId is required");
  }

  return db
    .insert(paymentPeriodicMerchantSettlements)
    .values({
      status: props.status ?? PaymentSettlementStatusEnum.SUCCESS,
      settlementPeriodFrom,
      settlementPeriodTo,
      issueNumber: `TEST-${Math.floor(Math.random() * 1000000)
        .toString()
        .padStart(6, "0")}`, // ランダムな発行番号を生成
      settlementType: props.settlementType ?? PaymentSettlementTypeEnum.PAYMENT,
      merchantId: props.merchantId,
      createdAt: props.createdAt ?? now.toJSDate(),
      chargeCount: props.chargeCount ?? 0,
      chargeAmount: props.chargeAmount ?? 0,
      chargeFee: props.chargeFee ?? 0,
      chargeFeeConsumptionTax: props.chargeFeeConsumptionTax ?? 0,
      chargeCancelCount: props.chargeCancelCount ?? 0,
      chargeCancelAmount: props.chargeCancelAmount ?? 0,
      chargeCancelFee: props.chargeCancelFee ?? 0,
      chargeCancelFeeConsumptionTax: props.chargeCancelFeeConsumptionTax ?? 0,
      paymentCount: props.paymentCount ?? 0,
      paymentAmount: props.paymentAmount ?? 0,
      paymentFee: props.paymentFee ?? 0,
      paymentFeeConsumptionTax: props.paymentFeeConsumptionTax ?? 0,
      paymentCancelCount: props.paymentCancelCount ?? 0,
      paymentCancelAmount: props.paymentCancelAmount ?? 0,
      paymentCancelFee: props.paymentCancelFee ?? 0,
      paymentCancelFeeConsumptionTax: props.paymentCancelFeeConsumptionTax ?? 0,
      pointPaymentCount: props.pointPaymentCount ?? 0,
      pointPaymentAmount: props.pointPaymentAmount ?? 0,
      pointPaymentFee: props.pointPaymentFee ?? 0,
      pointPaymentCancelCount: props.pointPaymentCancelCount ?? 0,
      pointPaymentCancelAmount: props.pointPaymentCancelAmount ?? 0,
      pointPaymentCancelFee: props.pointPaymentCancelFee ?? 0,
      pointRewardIssueCount: props.pointRewardIssueCount ?? 0,
      pointRewardUsageCount: props.pointRewardUsageCount ?? 0,
      pointRewardUsageAmount: props.pointRewardUsageAmount ?? 0,
      pointRewardUsageConsumptionTax: props.pointRewardUsageConsumptionTax ?? 0,
      settlementAmount: props.settlementAmount ?? 0,
      settlementPaymentAmount: props.settlementPaymentAmount ?? 0,
      settlementBillingAmount: props.settlementBillingAmount ?? 0,
      prevPeriodCarryoverAmount: props.prevPeriodCarryoverAmount ?? 0,
      nextPeriodCarryoverAmount: props.nextPeriodCarryoverAmount ?? 0,
      isManual: props.isManual ?? false,
    })
    .returning()
    .get();
}

/**
 * テスト用の加盟店月締め精算データを複数作成する
 */
export async function generateTestPaymentPeriodicMerchantSettlements(
  length: number,
  props: (index: number) => GenerateTestPaymentPeriodicMerchantSettlementProps,
) {
  return Promise.all(
    Array.from({ length }).map((_, index) =>
      generateTestPaymentPeriodicMerchantSettlement(props(index)),
    ),
  );
}
