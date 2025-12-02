/** 加盟店店舗ジャンル */
export const MerchantStoreGenreEnum = {
  /** グルメ・飲食店 */
  RESTAURANT: "RESTAURANT",

  /** スーパーマーケット・コンビニ */
  RETAIL: "RETAIL",

  /** ドラッグストア・薬局 */
  PHARMACY: "PHARMACY",

  /** 家電量販店 */
  ELECTRONICS: "ELECTRONICS",

  /** 自動車関連 */
  AUTOMOTIVE: "AUTOMOTIVE",

  /** 病院・クリニック */
  MEDICAL: "MEDICAL",

  /** 宿泊・観光施設 */
  TOURISM: "TOURISM",

  /** 複合施設 */
  COMPLEX: "COMPLEX",

  /** その他 */
  OTHER: "OTHER",
} as const;

/** 加盟店店舗ジャンルのオプション */
export const MerchantStoreGenreOptions = [
  MerchantStoreGenreEnum.RESTAURANT,
  MerchantStoreGenreEnum.RETAIL,
  MerchantStoreGenreEnum.PHARMACY,
  MerchantStoreGenreEnum.ELECTRONICS,
  MerchantStoreGenreEnum.AUTOMOTIVE,
  MerchantStoreGenreEnum.MEDICAL,
  MerchantStoreGenreEnum.TOURISM,
  MerchantStoreGenreEnum.COMPLEX,
  MerchantStoreGenreEnum.OTHER,
] as const;

export type MerchantStoreGenreType =
  (typeof MerchantStoreGenreEnum)[keyof typeof MerchantStoreGenreEnum];
