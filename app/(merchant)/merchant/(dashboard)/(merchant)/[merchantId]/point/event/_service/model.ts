import {
  cuidSchema,
  descriptionSchema,
  nameSchema,
  numberSchema,
} from "@/core/lib/valibot/schemas/basic";
import { dateSchema } from "@/core/lib/valibot/schemas/date";
import { nullishPositionSchema } from "@/core/lib/valibot/schemas/map";
import { booleanSchema } from "@/core/lib/valibot/schemas/primitive";
import { PointEventPointConditionEnum } from "@/db/schema/point.enum";
import {
  type InferOutput,
  cuid2,
  enum_,
  nullish,
  object,
  optional,
  pipe,
  record,
  string,
} from "valibot";

export const ApplyPointEventModel = object({
  id: string(),
});

export type ApplyPointEventModelType = InferOutput<typeof ApplyPointEventModel>;

/**
 * ポイントイベントを追加するためのモデル
 */
export const CreatePointEventModel = object({
  // イベント名
  name: nameSchema,
  // 作成加盟店
  merchantId: cuidSchema,
  // 獲得ポイント数
  rewardPoint: numberSchema,
  // 対象店舗
  merchantStoreIds: optional(record(string(), booleanSchema)),
  // ポイント種別
  pointCategoryId: pipe(
    string("ポイント種別を選択してください。"),
    cuid2("ポイント種別が不正です。"),
  ),
  // ポイント付与条件
  pointCondition: enum_(
    PointEventPointConditionEnum,
    "ポイント付与条件を選択してください。",
  ),
  // 上限ポイント数
  limitPoint: numberSchema,
  // 有効期限
  validPeriod: object({
    // 有効期間from
    validFrom: dateSchema,
    // 有効期間to
    validTo: dateSchema,
  }),
  // 位置情報
  mapPosition: nullishPositionSchema,
  // 説明
  description: descriptionSchema,
});

// type
export type CreatePointEventModelType = InferOutput<
  typeof CreatePointEventModel
>;

/**
 * ポイントイベントを更新するためのモデル（申請承認前）
 */
export const UpdatePointEventBeforeApprovalModel = object({
  id: cuidSchema,
  // 作成加盟店
  merchantId: cuidSchema,
  // イベント名
  name: optional(nameSchema),
  // 獲得ポイント数
  rewardPoint: optional(numberSchema),
  // 対象店舗
  merchantStoreIds: nullish(record(string(), booleanSchema)),
  // ポイント種別
  pointCategoryId: optional(
    pipe(
      string("ポイント種別IDを選択してください。"),
      cuid2("ポイント種別IDが不正です。"),
    ),
  ),
  // ポイント付与条件
  pointCondition: optional(
    enum_(PointEventPointConditionEnum, "ポイント付与条件を選択してください。"),
  ),
  // 上限ポイント数
  limitPoint: optional(numberSchema),
  // イベント開催期間
  validPeriod: optional(
    object({
      // 開催開始日
      validFrom: dateSchema,
      // 開催終了日
      validTo: dateSchema,
    }),
  ),
  // 位置情報
  mapPosition: nullish(nullishPositionSchema),
  // 説明
  description: nullish(descriptionSchema),
});

// type
export type UpdatePointEventBeforeApprovalModelType = InferOutput<
  typeof UpdatePointEventBeforeApprovalModel
>;

/**
 * ポイントイベントを更新するためのモデル（承認後）
 */
export const UpdatePointEventAfterApprovalModel = object({
  id: cuidSchema,
  // 作成加盟店
  merchantId: cuidSchema,
  // イベント開催期間
  validPeriod: optional(
    object({
      // 開催開始日
      validFrom: dateSchema,
      // 開催終了日
      validTo: dateSchema,
    }),
  ),
});

// type
export type UpdatePointEventAfterApprovalModelType = InferOutput<
  typeof UpdatePointEventAfterApprovalModel
>;
