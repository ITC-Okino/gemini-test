import {
  cuidSchema,
  descriptionSchema,
  nameSchema,
  numberSchema,
} from "@/core/lib/valibot/schemas/basic";
import { dateSchema } from "@/core/lib/valibot/schemas/date";
import { nullishPositionSchema } from "@/core/lib/valibot/schemas/map";
import { PointEventPointConditionEnum } from "@/db/schema/point.enum";
import {
  type InferOutput,
  cuid2,
  enum_,
  nullish,
  object,
  optional,
  pipe,
  string,
} from "valibot";

/**
 * ポイントイベントを追加するためのモデル
 */
export const CreatePointEventModel = pipe(
  object({
    // イベント名
    name: nameSchema,
    // 獲得ポイント数
    rewardPoint: numberSchema,
    // 部門
    providerDivision: optional(
      object({
        id: cuidSchema,
      }),
    ),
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
  }),
);

// type
export type CreatePointEventModelType = InferOutput<
  typeof CreatePointEventModel
>;

/**
 * ポイントイベントを更新するためのモデル
 */
export const UpdatePointEventModel = pipe(
  object({
    id: cuidSchema,
    // イベント名
    name: optional(nameSchema),
    // 獲得ポイント数
    rewardPoint: optional(numberSchema),
    // ポイント種別
    pointCategoryId: optional(
      pipe(
        string("ポイント種別IDを選択してください。"),
        cuid2("ポイント種別IDが不正です。"),
      ),
    ),
    // 上限ポイント数
    limitPoint: optional(numberSchema),
    // 有効期限
    validPeriod: optional(
      object({
        // 有効期間from
        validFrom: dateSchema,
        // 有効期間to
        validTo: dateSchema,
      }),
    ),
    // 位置情報
    mapPosition: nullish(nullishPositionSchema),
    // 説明
    description: nullish(descriptionSchema),
  }),
);

// type
export type UpdatePointEventModelType = InferOutput<
  typeof UpdatePointEventModel
>;
