import { db, payments } from "@/db";
import type { PaymentMethodType, PaymentStatus, PaymentType } from "@/db/enum";
import { seed } from "@ngneat/falso";

/**
 * テスト用の決済データを生成する関数のパラメーター
 */
export interface GenerateTestPaymentProps {
  seed?: string;
  type: PaymentType;
  methodType?: PaymentMethodType;
  status?: PaymentStatus;
  price?: number;
  valueBalance?: number;
  pointBalance?: number;
  cardNo?: string;
  paymentOrderId?: string;
  providerTerminalId?: string;
  merchantId?: string;
  merchantStoreId?: string;
  merchantStoreTerminalId?: string;
  userAccountId?: string;
  referencePaymentId?: string;
  tranAt?: Date;
  pointRewardId?: string;
  pointRewardShipmentId?: string;
  pointRewardUsageId?: string;
  pointRewardDonationId?: string;
  pointRewardOPGiftId?: string;
  pointEventId?: string;
  pointEventLocationId?: string;
}

/**
 * テスト用の決済データを生成する。
 */
export async function generateTestPayment(props: GenerateTestPaymentProps) {
  if (props.seed) {
    seed(props.seed);
  }

  return db
    .insert(payments)
    .values({
      type: props.type,
      methodType: props.methodType,
      status: props.status || "SUCCESS",
      price: props.price || 0,
      valueBalance: props.valueBalance,
      pointBalance: props.pointBalance,
      userAccountId: props.userAccountId,
      paymentOrderId: props.paymentOrderId,
      providerTerminalId: props.providerTerminalId,
      merchantId: props.merchantId,
      merchantStoreId: props.merchantStoreId,
      merchantStoreTerminalId: props.merchantStoreTerminalId,
      referencePaymentId: props.referencePaymentId,
      pointRewardId: props.pointRewardId,
      pointRewardShipmentId: props.pointRewardShipmentId,
      pointRewardUsageId: props.pointRewardUsageId,
      pointRewardDonationId: props.pointRewardDonationId,
      pointRewardOPGiftId: props.pointRewardOPGiftId,
      pointEventId: props.pointEventId,
      pointEventLocationId: props.pointEventLocationId,
      tranAt: props.tranAt,
    })
    .returning()
    .get();
}

/**
 * テスト用の決済データを複数作成する。
 */
export async function generateTestPayments(
  length: number,
  props: (index: number) => GenerateTestPaymentProps,
) {
  return Promise.all(
    Array.from({ length }).map((_, index) => generateTestPayment(props(index))),
  );
}
