/** APIログの種別 */
export const ApiLogTypeEnum = {
  /** 郵便番号検索API */
  POSTCODE: "POSTCODE",
  /** バリューカードAPI */
  VALUECARD: "VALUECARD",
  /** バリューカード 残高取得 */
  VALUECARD_GET_BALANCE: "VALUECARD_GET_BALANCE",
  /** バリューカード activate */
  VALUECARD_ACTIVATE: "VALUECARD_ACTIVATE",
  /** バリューカード 要求取消 */
  VALUECARD_FORCE_CANCEL: "VALUECARD_FORCE_CANCEL",
  /** バリューカード ポイント利用 */
  VALUECARD_POINT_USE: "VALUECARD_POINT_USE",
  /** トークンシステム */
  VALUECARD_TOKENSYSTEM_TOKENIZATION: "VALUECARD_TOKENSYSTEM_TOKENIZATION",
} as const;

export const ApiLogTypeOptions = [
  ApiLogTypeEnum.POSTCODE,
  ApiLogTypeEnum.VALUECARD,
  ApiLogTypeEnum.VALUECARD_GET_BALANCE,
  ApiLogTypeEnum.VALUECARD_ACTIVATE,
  ApiLogTypeEnum.VALUECARD_FORCE_CANCEL,
  ApiLogTypeEnum.VALUECARD_POINT_USE,
  ApiLogTypeEnum.VALUECARD_TOKENSYSTEM_TOKENIZATION,
] as const;

export type ApiLogType = (typeof ApiLogTypeEnum)[keyof typeof ApiLogTypeEnum];

/** 銀行口座種別 */
export const BankAccountTypeEnum = {
  /** 普通 */
  ORDINARY: "ORDINARY",
  /** 当座 */
  CURRENT: "CURRENT",
} as const;

export const BankAccountTypeOptions = [
  BankAccountTypeEnum.ORDINARY,
  BankAccountTypeEnum.CURRENT,
] as const;

export type BankAccountType =
  (typeof BankAccountTypeEnum)[keyof typeof BankAccountTypeEnum];

/** 汎用処理ステータス */
export const ProcessStatusEnum = {
  /** 未処理 */
  PENDING: "PENDING",
  /** 処理中 */
  PROCESSING: "PROCESSING",
  /** 処理済み（成功） */
  SUCCESS: "SUCCESS",
  /** 処理済み（失敗） */
  FAILED: "FAILED",
  /** キャンセル済み */
  CANCELED: "CANCELED",
} as const;

export const ProcessStatusOptions = [
  ProcessStatusEnum.PENDING,
  ProcessStatusEnum.PROCESSING,
  ProcessStatusEnum.SUCCESS,
  ProcessStatusEnum.FAILED,
  ProcessStatusEnum.CANCELED,
] as const;

export type ProcessStatus =
  (typeof ProcessStatusEnum)[keyof typeof ProcessStatusEnum];

/** 招待ステータス */
export const InvitationStatusEnum = {
  /** 未招待 */
  NOT_INVITED: "NOT_INVITED",
  /** 招待中 */
  PENDING: "PENDING",
  /** 招待をキャンセル */
  CANCELED: "CANCELED",
  /** 招待を拒否 */
  REJECTED: "REJECTED",
  /** 招待を受諾 */
  ACCEPTED: "ACCEPTED",
} as const;

export const InvitationStatusOptions = [
  InvitationStatusEnum.NOT_INVITED,
  InvitationStatusEnum.PENDING,
  InvitationStatusEnum.CANCELED,
  InvitationStatusEnum.REJECTED,
  InvitationStatusEnum.ACCEPTED,
] as const;

export type InvitationStatus =
  (typeof InvitationStatusEnum)[keyof typeof InvitationStatusEnum];
