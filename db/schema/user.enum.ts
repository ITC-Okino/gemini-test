/** アクティブのステータス */
export const ActiveStatusEnum = {
  /** アクティブ */
  ACTIVE: "ACTIVE",
  /** 非アクティブ */
  INACTIVE: "INACTIVE",
} as const;

export const ActiveStatusOptions = [
  ActiveStatusEnum.ACTIVE,
  ActiveStatusEnum.INACTIVE,
] as const;

export type ActiveStatus =
  (typeof ActiveStatusEnum)[keyof typeof ActiveStatusEnum];

/** 性別の種別 */
export const GenderEnum = {
  /** 設定しない */
  UNSPECIFIED: "UNSPECIFIED",
  /** 男性 */
  MAN: "MAN",
  /** 女性 */
  WOMAN: "WOMAN",
  /** その他 */
  OTHER: "OTHER",
} as const;

export const GenderOptions = [
  GenderEnum.UNSPECIFIED,
  GenderEnum.MAN,
  GenderEnum.WOMAN,
  GenderEnum.OTHER,
] as const;

export type Gender = (typeof GenderEnum)[keyof typeof GenderEnum];

/** 子どもの性別の種別 */
export const ChildGenderEnum = {
  /** 設定しない */
  UNSPECIFIED: "UNSPECIFIED",
  /** 男性 */
  MAN: "MAN",
  /** 女性 */
  WOMAN: "WOMAN",
} as const;

export const ChildGenderOptions = [
  ChildGenderEnum.UNSPECIFIED,
  ChildGenderEnum.MAN,
  ChildGenderEnum.WOMAN,
] as const;

export type ChildGender =
  (typeof ChildGenderEnum)[keyof typeof ChildGenderEnum];

/** ポイントの使用設定 */
export const PointUsagePreferenceEnum = {
  /** ポイントを使用する */
  USE: "USE",
  /** ポイントを貯める */
  SAVE: "SAVE",
} as const;

export const PointUsagePreferenceOptions = [
  PointUsagePreferenceEnum.USE,
  PointUsagePreferenceEnum.SAVE,
] as const;

export type PointUsagePreference =
  (typeof PointUsagePreferenceEnum)[keyof typeof PointUsagePreferenceEnum];
