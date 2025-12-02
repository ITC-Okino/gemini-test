/**
 * お金関連のスキーマを定義する。
 */
import "../i18n";
import "@valibot/i18n/ja/integer";
import "@valibot/i18n/ja/minValue";
import "@valibot/i18n/ja/maxValue";

import {
  type InferOutput,
  integer,
  maxValue,
  minValue,
  number,
  pipe,
  string,
  transform,
  union,
} from "valibot";

/**
 * 日本円のスキーマ。
 */
export const yenSchema = pipe(
  union([string(), number()]),
  transform(Number),
  integer(),
  minValue(1),
  maxValue(999999999),
);
export type YenSchemaType = InferOutput<typeof yenSchema>;

/**
 * 日本円のスキーマ。（0円を許容する）
 */
export const yenWithZeroSchema = pipe(
  union([string(), number()]),
  transform(Number),
  integer(),
  minValue(0),
  maxValue(999999999),
);
export type YenWithZeroSchemaType = InferOutput<typeof yenWithZeroSchema>;
