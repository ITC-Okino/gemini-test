import { DateTime } from "@/core/lib/date";
import { db } from "@/db";
import { paymentDailyMerchantStoreSettlements } from "@/db/schema/payment-settlement";
import {
  PaymentSettlementStatusEnum,
  type PaymentSettlementStatusType,
} from "@/db/schema/payment-settlement.enum";
import { seed } from "@ngneat/falso";

/**
 * テスト用の加盟店店舗別日別精算データを生成する関数のパラメーター
 */
export interface GenerateTestPaymentDailyMerchantStoreSettlementProps {
  seed?: string;
  createdAt?: Date;
  settlementDate?: string;
  status?: PaymentSettlementStatusType;
  merchantId: string;
  merchantStoreId: string;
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
}

/**
 * テスト用の加盟店店舗別日別精算データを生成する
 */
export async function generateTestPaymentDailyMerchantStoreSettlement(
  props: GenerateTestPaymentDailyMerchantStoreSettlementProps,
) {
  if (props.seed) {
    seed(props.seed);
  }

  const now = DateTime.now();
  const settlementDate = props.settlementDate ?? now.toFormat("yyyyMMdd");

  if (!props.merchantStoreId) {
    throw new Error("merchantStoreId is required");
  }

  return db
    .insert(paymentDailyMerchantStoreSettlements)
    .values({
      status: props.status ?? PaymentSettlementStatusEnum.SUCCESS,
      settlementDate,
      merchantId: props.merchantId,
      merchantStoreId: props.merchantStoreId,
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
      pointPaymentCount: props.paymentCancelCount ?? 0,
      pointPaymentAmount: props.paymentCancelAmount ?? 0,
      pointPaymentFee: props.paymentCancelFee ?? 0,
      pointPaymentCancelCount: props.paymentCancelCount ?? 0,
      pointPaymentCancelAmount: props.paymentCancelAmount ?? 0,
      pointPaymentCancelFee: props.paymentCancelFee ?? 0,
      pointRewardIssueCount: props.pointRewardIssueCount ?? 0,
      pointRewardUsageCount: props.pointRewardUsageCount ?? 0,
      pointRewardUsageAmount: props.pointRewardUsageAmount ?? 0,
      pointRewardUsageConsumptionTax: props.pointRewardUsageConsumptionTax ?? 0,
    })
    .returning()
    .get();
}

/**
 * テスト用の加盟店店舗別日別精算データを複数作成する
 */
export async function generateTestPaymentDailyMerchantStoreSettlements(
  length: number,
  props: (
    index: number,
  ) => GenerateTestPaymentDailyMerchantStoreSettlementProps,
) {
  return Promise.all(
    Array.from({ length }).map((_, index) =>
      generateTestPaymentDailyMerchantStoreSettlement(props(index)),
    ),
  );
}
