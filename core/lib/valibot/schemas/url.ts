/**
 * URL に関するスキーマを定義する。
 */
import "../i18n";
import "@valibot/i18n/ja/url";
import "@valibot/i18n/ja/regex";
import "@valibot/i18n/ja/maxLength";

import {
  url,
  type InferOutput,
  literal,
  maxLength,
  nullish,
  pipe,
  regex,
  string,
  trim,
  union,
} from "valibot";

/**
 * URL のスキーマ。
 * Google Map のURLを想定しているため、2048文字まで許容する。（DBはdb.Text型に設定している）
 */
export const urlSchema = pipe(
  string("入力してください。"),
  trim(),
  maxLength(2048, "URLが長すぎます。"),
  url("URLの形式が正しくありません。"),
  regex(/^https?:\/\//, "httpsで始まるURLを指定してください。"),
);
export type UrlSchemaType = InferOutput<typeof urlSchema>;

/**
 * URLのスキーマ（オプション）
 */
export const urlSchemaWithOptional = union([urlSchema, nullish(literal(""))]);

export type UrlSchemaWithOptionalType = InferOutput<
  typeof urlSchemaWithOptional
>;
