/**
 * プリミティブ値のスキーマを定義する。
 */
import "../i18n";
import "@valibot/i18n/ja/integer";

import {
  type InferOutput,
  boolean,
  integer,
  pipe,
  transform,
  unknown,
} from "valibot";

/**
 * 真偽値のスキーマ。
 */
export const booleanSchema = pipe(unknown(), transform(Boolean), boolean());
export type BooleanSchemaType = InferOutput<typeof booleanSchema>;

/**
 * 整数のスキーマ。
 */
export const intSchema = pipe(unknown(), transform(Number), integer());
export type IntSchemaType = InferOutput<typeof intSchema>;
