import { nameSchema } from "@/core/lib/valibot/schemas/basic";
import { addressSchema } from "@/core/lib/valibot/schemas/personal";
import { PointRewardCategoryEnum } from "@/db/schema/point.enum";
import {
  type InferInput,
  literal,
  minValue,
  number,
  object,
  optional,
  pipe,
  string,
  undefined_,
  union,
} from "valibot";

/**
 * ポイント交換商品の発送先のモデル
 */
const PointRewardShipmentModel = object({
  name: nameSchema,
  address: addressSchema,
});

/**
 * ポイント交換商品の発送先を更新する際のモデル
 */
export const UpdatePointRewardShipmentModel = object({
  name: optional(nameSchema),
  address: optional(addressSchema),
});

/**
 * ポイント交換商品の数量のモデル
 */
const PointRewardCountModel = pipe(
  number(),
  minValue(1, "数量は1以上を指定してください"),
);

/**
 * ポイント交換商品の申込時のモデル
 */
export const PayPointRewardModel = union([
  // rewardCategory が "PRODUCT" の場合
  object({
    rewardCategory: literal(PointRewardCategoryEnum.PRODUCT),
    rewardId: string(),
    count: PointRewardCountModel,
    shipment: PointRewardShipmentModel,
  }),

  // rewardCategory が "COUPON" もしくは "EXPERIENCE" の場合
  object({
    rewardCategory: union([
      literal(PointRewardCategoryEnum.COUPON),
      literal(PointRewardCategoryEnum.EXPERIENCE),
    ]),
    rewardId: string(),
    count: optional(undefined_()),
    shipment: optional(undefined_()),
  }),

  // rewardCategory が "DONATION" の場合
  object({
    rewardCategory: literal(PointRewardCategoryEnum.DONATION),
    rewardId: string(),
    count: PointRewardCountModel,
    shipment: optional(undefined_()),
  }),

  // rewardCategory が "OP_GIFT" の場合
  object({
    rewardCategory: literal(PointRewardCategoryEnum.OP_GIFT),
    rewardId: string(),
    count: optional(undefined_()),
    shipment: optional(undefined_()),
  }),
]);

export type PayPointRewardModelType = InferInput<typeof PayPointRewardModel>;
