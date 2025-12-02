/** 決済実績種別 */
export const PaymentTypeEnum = {
  /** アクティベーション */
  ACTIVATE: "ACTIVATE",

  /** 利用 */
  USE: "USE",

  /** 利用取り消し */
  USE_CANCEL: "USE_CANCEL",

  /** チャージ */
  CHARGE: "CHARGE",

  /** チャージ取り消し */
  CHARGE_CANCEL: "CHARGE_CANCEL",

  /** 返金 */
  RETURN: "RETURN",

  /** ポイントイベント */
  POINT_EVENT: "POINT_EVENT",

  /** ポイント交換（発行） */
  POINT_REWARD: "POINT_REWARD",

  /** ポイント交換（利用） */
  POINT_REWARD_USE: "POINT_REWARD_USE",

  /** 加盟店クーポン（発行） */
  MERCHANT_COUPON_ISSUE: "MERCHANT_COUPON_ISSUE",

  /** 加盟店クーポン（利用） */
  MERCHANT_COUPON_USE: "MERCHANT_COUPON_USE",
} as const;

/** 支払い種別のオプション */
export const PaymentTypeOptions = [
  PaymentTypeEnum.ACTIVATE,
  PaymentTypeEnum.USE,
  PaymentTypeEnum.USE_CANCEL,
  PaymentTypeEnum.CHARGE,
  PaymentTypeEnum.CHARGE_CANCEL,
  PaymentTypeEnum.RETURN,
  PaymentTypeEnum.POINT_EVENT,
  PaymentTypeEnum.POINT_REWARD,
  PaymentTypeEnum.POINT_REWARD_USE,
  PaymentTypeEnum.MERCHANT_COUPON_ISSUE,
  PaymentTypeEnum.MERCHANT_COUPON_USE,
] as const;

export type PaymentType =
  (typeof PaymentTypeEnum)[keyof typeof PaymentTypeEnum];

/** 決済詳細の種類 */
export const PaymentTransactionTypeEnum = {
  /** 基本バリュー */
  VALUE: "VALUE",
  /** ポイント */
  POINT: "POINT",
  /** 基本バリューのキャンセル */
  VALUE_CANCEL: "VALUE_CANCEL",
  /** ポイントのキャンセル */
  POINT_CANCEL: "POINT_CANCEL",
  /** 内部的な決済処理 */
  INTERNAL: "INTERNAL",
} as const;

/** 決済詳細の種類のオプション */
export const PaymentTransactionTypeOptions = [
  PaymentTransactionTypeEnum.VALUE,
  PaymentTransactionTypeEnum.POINT,
  PaymentTransactionTypeEnum.VALUE_CANCEL,
  PaymentTransactionTypeEnum.POINT_CANCEL,
  PaymentTransactionTypeEnum.INTERNAL,
] as const;

/** 決済詳細の種類の型 */
export type PaymentTransactionType =
  (typeof PaymentTransactionTypeEnum)[keyof typeof PaymentTransactionTypeEnum];

/** 取引の種別 */
export const PaymentTransactionOperationTypeEnum = {
  /** 残高 */
  BALANCE: "BALANCE",
  /** アクティベーション */
  ACTIVATE: "ACTIVATE",
  /** チャージ */
  CHARGE: "CHARGE",
  /** チャージ取り消し */
  CHARGE_CANCEL: "CHARGE_CANCEL",
  /** 利用 */
  USE: "USE",
  /** 利用取り消し */
  USE_CANCEL: "USE_CANCEL",
  /** 返品 */
  RETURN: "RETURN",
  /** 加盟店残高 */
  MERCHANT_BALANCE: "MERCHANT_BALANCE",
  /** 加盟店チャージ */
  MERCHANT_CHARGE: "MERCHANT_CHARGE",
  /** 加盟店チャージ取り消し */
  MERCHANT_CHARGE_CANCEL: "MERCHANT_CHARGE_CANCEL",
  /** 加盟店利用 */
  MERCHANT_USE: "MERCHANT_USE",
  /** 加盟店利用取り消し */
  MERCHANT_USE_CANCEL: "MERCHANT_USE_CANCEL",
} as const;

/** 取引の種別のオプション */
export const PaymentTransactionOperationTypeOptions = [
  PaymentTransactionOperationTypeEnum.BALANCE,
  PaymentTransactionOperationTypeEnum.ACTIVATE,
  PaymentTransactionOperationTypeEnum.CHARGE,
  PaymentTransactionOperationTypeEnum.CHARGE_CANCEL,
  PaymentTransactionOperationTypeEnum.USE,
  PaymentTransactionOperationTypeEnum.USE_CANCEL,
  PaymentTransactionOperationTypeEnum.RETURN,
  PaymentTransactionOperationTypeEnum.MERCHANT_BALANCE,
  PaymentTransactionOperationTypeEnum.MERCHANT_CHARGE,
  PaymentTransactionOperationTypeEnum.MERCHANT_CHARGE_CANCEL,
  PaymentTransactionOperationTypeEnum.MERCHANT_USE,
  PaymentTransactionOperationTypeEnum.MERCHANT_USE_CANCEL,
] as const;

/** 取引の種別の型 */
export type PaymentTransactionOperationType =
  (typeof PaymentTransactionOperationTypeEnum)[keyof typeof PaymentTransactionOperationTypeEnum];

/** 決済処理ステータス */
export const PaymentStatusEnum = {
  /** 処理中 */
  PROCESSING: "PROCESSING",
  /** 処理済み（成功） */
  SUCCESS: "SUCCESS",
  /** 処理済み（失敗） */
  FAILED: "FAILED",
  /** レスポンスなし */
  NO_RESPONSE: "NO_RESPONSE",
} as const;

/** 汎用処理ステータスのオプション */
export const PaymentStatusOptions = [
  PaymentStatusEnum.PROCESSING,
  PaymentStatusEnum.SUCCESS,
  PaymentStatusEnum.FAILED,
  PaymentStatusEnum.NO_RESPONSE,
] as const;

/** 汎用処理ステータスの型 */
export type PaymentStatus =
  (typeof PaymentStatusEnum)[keyof typeof PaymentStatusEnum];

/** 決済詳細の入力値の種類（Service側と同じ） */
export const PaymentTransactionVolumeTypeEnum = {
  /** 金額 */
  VALUE: "VALUE",
  /** ポイント */
  POINT: "POINT",
} as const;

/** 決済詳細の入力値の種類のオプション */
export const PaymentTransactionVolumeTypeOptions = [
  PaymentTransactionVolumeTypeEnum.VALUE,
  PaymentTransactionVolumeTypeEnum.POINT,
] as const;

/** 決済詳細の入力値の種類の型 */
export type PaymentTransactionVolumeType =
  (typeof PaymentTransactionVolumeTypeEnum)[keyof typeof PaymentTransactionVolumeTypeEnum];

/** 支払い注文種別 */
export const PaymentMethodTypeEnum = {
  /** MPM */
  MPM: "MPM",
  /** CPM */
  CPM: "CPM",
  /** 手動 */
  MANUAL: "MANUAL",
} as const;

/** 支払い注文種別のオプション */
export const PaymentMethodTypeOptions = [
  PaymentMethodTypeEnum.MPM,
  PaymentMethodTypeEnum.CPM,
  PaymentMethodTypeEnum.MANUAL,
] as const;

/** 支払い注文種別の型 */
export type PaymentMethodType =
  (typeof PaymentMethodTypeEnum)[keyof typeof PaymentMethodTypeEnum];
