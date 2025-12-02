/** 表示範囲の種別 */
export const DisplayTargetEnum = {
  /** 全体表示 */
  ALL: "ALL",
  /** 条件指定 */
  CONDITIONAL: "CONDITIONAL",
} as const;

export const DisplayTargetOptions = [
  DisplayTargetEnum.ALL,
  DisplayTargetEnum.CONDITIONAL,
] as const;

export type DisplayTarget =
  (typeof DisplayTargetEnum)[keyof typeof DisplayTargetEnum];

export type DisplayTargetType =
  (typeof DisplayTargetEnum)[keyof typeof DisplayTargetEnum];

/** コンテンツのステータス */
export const ContentsStatusEnum = {
  /** 公開中 */
  ACTIVE: "ACTIVE",
  /** 非公開 */
  INACTIVE: "INACTIVE",
} as const;

export type ContentsStatus =
  (typeof ContentsStatusEnum)[keyof typeof ContentsStatusEnum];

export const ContentsStatusOptions = [
  ContentsStatusEnum.ACTIVE,
  ContentsStatusEnum.INACTIVE,
] as const;

/** yes or no or unsetのEnum */
export const YesNoUnsetEnum = {
  YES: "YES",
  NO: "NO",
  UNSET: "UNSET",
} as const;

export type YesNoUnset = (typeof YesNoUnsetEnum)[keyof typeof YesNoUnsetEnum];

/** 検索条件がAND検索かOR検索かのEnum */
export const SearchConditionEnum = {
  AND: "AND",
  OR: "OR",
} as const;

export type SearchCondition =
  (typeof SearchConditionEnum)[keyof typeof SearchConditionEnum];

export const SearchConditionOptions = [
  SearchConditionEnum.AND,
  SearchConditionEnum.OR,
] as const;
