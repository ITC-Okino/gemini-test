/** ポイント交換商品種別 */
export const PointRewardCategoryEnum = {
  /** 商品 */
  PRODUCT: "PRODUCT",

  /** クーポン */
  COUPON: "COUPON",

  /** 体験 */
  EXPERIENCE: "EXPERIENCE",

  /** 寄付 */
  DONATION: "DONATION",

  /** 小田急ポイント交換（OPギフト） */
  OP_GIFT: "OP_GIFT",
} as const;

export type PointRewardCategory =
  (typeof PointRewardCategoryEnum)[keyof typeof PointRewardCategoryEnum];

/** ポイント交換商品種別のオプション */
export const PointRewardCategoryOptions = [
  PointRewardCategoryEnum.PRODUCT,
  PointRewardCategoryEnum.COUPON,
  PointRewardCategoryEnum.EXPERIENCE,
  PointRewardCategoryEnum.DONATION,
  PointRewardCategoryEnum.OP_GIFT,
] as const;

export const PointEventApplicationStatusEnum = {
  /** 下書き */
  DRAFT: "DRAFT",
  /** 申請中 */
  PENDING: "PENDING",
  /** 却下 */
  REJECTED: "REJECTED",
  /** 承認 */
  APPROVED: "APPROVED",
} as const;

/** ポイントイベント申請ステータス */
export const PointEventApplicationStatusOptions = [
  PointEventApplicationStatusEnum.DRAFT,
  PointEventApplicationStatusEnum.PENDING,
  PointEventApplicationStatusEnum.REJECTED,
  PointEventApplicationStatusEnum.APPROVED,
] as const;

export type PointEventApplicationStatusType =
  (typeof PointEventApplicationStatusEnum)[keyof typeof PointEventApplicationStatusEnum];

/** ポイントイベントステータス */
export const PointEventStatusEnum = {
  /** 開催中 */
  ACTIVE: "ACTIVE",
  /** 非公開 */
  INACTIVE: "INACTIVE",
  /** 開催終了 */
  EXPIRED: "EXPIRED",
  ...PointEventApplicationStatusEnum,
} as const;

export type PointEventStatus =
  (typeof PointEventStatusEnum)[keyof typeof PointEventStatusEnum];

/** ポイントイベントのポイント付与条件 */
export const PointEventPointConditionEnum = {
  /** 1日1回のみポイント付与 */
  ONCE_PER_DAY: "ONCE_PER_DAY",
  /** 期間中1回のみポイント付与 */
  ONCE_PER_PERIOD: "ONCE_PER_PERIOD",
} as const;

export type PointEventPointConditionType =
  (typeof PointEventPointConditionEnum)[keyof typeof PointEventPointConditionEnum];

export const PointEventPointConditionOptions = [
  PointEventPointConditionEnum.ONCE_PER_DAY,
  PointEventPointConditionEnum.ONCE_PER_PERIOD,
] as const;

/** ポイント交換商品申請ステータス */
export const PointRewardApplicationStatusEnum = {
  /** 下書き */
  DRAFT: "DRAFT",
  /** 申請中 */
  PENDING: "PENDING",
  /** 却下 */
  REJECTED: "REJECTED",
  /** 承認 */
  APPROVED: "APPROVED",
} as const;

/** ポイント交換商品申請ステータス */
export const PointRewardApplicationStatusOptions = [
  PointRewardApplicationStatusEnum.DRAFT,
  PointRewardApplicationStatusEnum.PENDING,
  PointRewardApplicationStatusEnum.REJECTED,
  PointRewardApplicationStatusEnum.APPROVED,
] as const;

export type PointRewardApplicationStatusType =
  (typeof PointRewardApplicationStatusEnum)[keyof typeof PointRewardApplicationStatusEnum];

/** ポイント交換商品ステータス（DB保存用） */
export const PointRewardStatusEnum = {
  /** 公開中 */
  ACTIVE: "ACTIVE",
  /** 非公開 */
  INACTIVE: "INACTIVE",
} as const;

export type PointRewardStatusType =
  (typeof PointRewardStatusEnum)[keyof typeof PointRewardStatusEnum];

/** ポイント交換商品ステータス（表示用、計算で判定） */
export const PointRewardDisplayStatusEnum = {
  /** 公開中 */
  ACTIVE: "ACTIVE",
  /** 非公開（コード残数0 or status=INACTIVE） */
  INACTIVE: "INACTIVE",
  /** 公開終了（交換終了日を過ぎた） */
  EXPIRED: "EXPIRED",
} as const;

export type PointRewardDisplayStatusType =
  (typeof PointRewardDisplayStatusEnum)[keyof typeof PointRewardDisplayStatusEnum];

/** OPギフトコード一括登録操作の種類 */
export const OPGiftCardStockUploadOperationEnum = {
  /** 一括登録 */
  ADD: "ADD",
  /** 一括削除 */
  DELETE: "DELETE",
} as const;

export const OPGiftCardStockUploadOperationOptions = [
  OPGiftCardStockUploadOperationEnum.ADD,
  OPGiftCardStockUploadOperationEnum.DELETE,
] as const;

export type OPGiftCardStockUploadOperation =
  (typeof OPGiftCardStockUploadOperationEnum)[keyof typeof OPGiftCardStockUploadOperationEnum];

/** OPギフトコード一括アップロードステータス */
export const OPGiftCardStockUploadStatusEnum = {
  /** 未処理 */
  PENDING: "PENDING",
  /** 処理中 */
  PROCESSING: "PROCESSING",
  /** 成功 */
  SUCCESS: "SUCCESS",
  /** 失敗 */
  FAILED: "FAILED",
  /** キャンセル */
  CANCELED: "CANCELED",
} as const;

export const OPGiftCardStockUploadStatusOptions = [
  OPGiftCardStockUploadStatusEnum.PENDING,
  OPGiftCardStockUploadStatusEnum.PROCESSING,
  OPGiftCardStockUploadStatusEnum.SUCCESS,
  OPGiftCardStockUploadStatusEnum.FAILED,
  OPGiftCardStockUploadStatusEnum.CANCELED,
] as const;

export type OPGiftCardStockUploadStatus =
  (typeof OPGiftCardStockUploadStatusEnum)[keyof typeof OPGiftCardStockUploadStatusEnum];
