/**
 * 日付に関するスキーマを定義する。
 */
import "../i18n";
import "@valibot/i18n/ja/regex";
import "@valibot/i18n/ja/minValue";
import "@valibot/i18n/ja/maxValue";

import {
  type InferOutput,
  date,
  maxValue,
  minValue,
  number,
  object,
  pipe,
  regex,
  string,
  transform,
  union,
} from "valibot";

/**
 * 日付のスキーマ。
 */
export const dateSchema = pipe(
  union([string(), number(), date()], "有効な日付を入力してください。"),
  transform((value) => (value instanceof Date ? value : new Date(value))),
  date("日付が不正です。"),
);

/**
 * 年のスキーマ。
 */
export const yearSchema = pipe(
  union([number(), string()]),
  transform(Number),
  minValue(1900),
  maxValue(2500),
);

/**
 * 月のスキーマ。
 */
export const monthSchema = pipe(
  union([number(), string()]),
  transform(Number),
  minValue(1),
  maxValue(12),
);

/**
 * 日にちのスキーマ。
 */
export const daySchema = pipe(
  union([number(), string()]),
  transform(Number),
  minValue(1),
  maxValue(31),
);

/**
 * タイム（HH:mm）のスキーマ。
 */
export const timeSchema = pipe(
  string(),
  regex(/^([01]\d|2[0-3]):?([0-5]\d)$/, "HH:mm の形式ではありません。"),
);

/**
 * 日付
 */
export const yearMonthDateSchema = object({
  year: yearSchema,
  month: monthSchema,
  day: daySchema,
});
export type YearMonthDateSchemaType = InferOutput<typeof yearMonthDateSchema>;
