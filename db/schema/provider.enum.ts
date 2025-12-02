/** 自治体メンバーのロール */
export const ProviderMemberRoleEnum = {
  /** 管理者 */
  ADMIN: "ADMIN",
  /** 担当者 */
  MEMBER: "MEMBER",
} as const;

export const ProviderMemberRoleOptions = [
  ProviderMemberRoleEnum.ADMIN,
  ProviderMemberRoleEnum.MEMBER,
] as const;

export type ProviderMemberRole =
  (typeof ProviderMemberRoleEnum)[keyof typeof ProviderMemberRoleEnum];

/** カード一括登録操作の種類 */
export const CardStockUploadOperationEnum = {
  /** 一括登録 */
  ADD: "ADD",
  /** 一括削除 */
  DELETE: "DELETE",
} as const;

export const CardStockUploadOperationOptions = [
  CardStockUploadOperationEnum.ADD,
  CardStockUploadOperationEnum.DELETE,
] as const;

export type CardStockUploadOperation =
  (typeof CardStockUploadOperationEnum)[keyof typeof CardStockUploadOperationEnum];
