/**
 * URL に関するスキーマを定義する。
 */
import "../i18n";

import {
  type InferOutput,
  maxValue,
  minValue,
  nullish,
  number,
  object,
  pipe,
} from "valibot";

/**
 * 緯度のスキーマ。
 */
const latitudeSchema = pipe(
  number("緯度を数値で指定してください。"),
  minValue(-90, "緯度は-90から90の間で指定してください。"),
  maxValue(90, "緯度は-90から90の間で指定してください。"),
);

/**
 * 経度のスキーマ。
 */
const longitudeSchema = pipe(
  number("経度を数値で指定してください。"),
  minValue(-180, "経度は-180から180の間で指定してください。"),
  maxValue(180, "経度は-180から180の間で指定してください。"),
);

/**
 * 位置情報のスキーマ。
 */
export const positionSchema = pipe(
  object({
    latitude: latitudeSchema,
    longitude: longitudeSchema,
  }),
);

export type PositionSchemaType = InferOutput<typeof positionSchema>;

/**
 * null許容の位置情報のスキーマ。
 */
export const nullishPositionSchema = pipe(
  object({
    latitude: nullish(latitudeSchema),
    longitude: nullish(longitudeSchema),
  }),
);

export type NullishPositionSchemaType = InferOutput<
  typeof nullishPositionSchema
>;
