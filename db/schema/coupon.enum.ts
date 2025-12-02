/**
 * クーポン種別
 */
export const MerchantCouponTypeEnum = {
  /** 決済連動型クーポン */
  PAYMENT_LINKED: "PAYMENT_LINKED",
  /** 提示型クーポン */
  DISPLAY: "DISPLAY",
} as const;

export type MerchantCouponType =
  (typeof MerchantCouponTypeEnum)[keyof typeof MerchantCouponTypeEnum];
export const MerchantCouponTypeOptions = [
  MerchantCouponTypeEnum.PAYMENT_LINKED,
  MerchantCouponTypeEnum.DISPLAY,
] as const;

/**
 * クーポンのステータス
 */
export const CouponStatusEnum = {
  /** 公開 */
  ACTIVE: "ACTIVE",
  /** 非公開 */
  INACTIVE: "INACTIVE",
} as const;

export type CouponStatus =
  (typeof CouponStatusEnum)[keyof typeof CouponStatusEnum];
export const CouponStatusOptions = [
  CouponStatusEnum.ACTIVE,
  CouponStatusEnum.INACTIVE,
] as const;

/**
 * クーポン利用履歴のステータス
 */
export const MerchantCouponUsageStatusEnum = {
  /** 未利用 */
  UNUSED: "UNUSED",
  /** 利用済み */
  USED: "USED",
} as const;

export type MerchantCouponUsageStatus =
  (typeof MerchantCouponUsageStatusEnum)[keyof typeof MerchantCouponUsageStatusEnum];
export const MerchantCouponUsageStatusOptions = [
  MerchantCouponUsageStatusEnum.UNUSED,
  MerchantCouponUsageStatusEnum.USED,
] as const;
