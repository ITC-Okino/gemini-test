/** 精算スタータス */
export const PaymentSettlementStatusEnum = {
  /** 成功 */
  SUCCESS: "SUCCESS",
  /** 作成中 */
  PROCESSING: "PROCESSING",
  /** 失敗 */
  FAILED: "FAILED",
} as const;

/** 精算スタータスのオプション */
export const PaymentSettlementStatusOptions = [
  PaymentSettlementStatusEnum.SUCCESS,
  PaymentSettlementStatusEnum.PROCESSING,
  PaymentSettlementStatusEnum.FAILED,
] as const;

/** 精算スタータスの型 */
export type PaymentSettlementStatusType =
  (typeof PaymentSettlementStatusOptions)[number];

/** 精算種別 */
export const PaymentSettlementTypeEnum = {
  /** 支払い */
  PAYMENT: "PAYMENT",
  /** 請求 */
  BILLING: "BILLING",
} as const;

/** 精算種別のオプション */
export const PaymentSettlementTypeOptions = [
  PaymentSettlementTypeEnum.PAYMENT,
  PaymentSettlementTypeEnum.BILLING,
] as const;

/** 精算種別の型 */
export type PaymentSettlementType =
  (typeof PaymentSettlementTypeOptions)[number];
