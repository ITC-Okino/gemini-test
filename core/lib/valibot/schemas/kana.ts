/**
 * かな・カナに関するスキーマを定義する。
 */
import "../i18n";
import "@valibot/i18n/ja/regex";
import "@valibot/i18n/ja/maxLength";
import "@valibot/i18n/ja/minLength";

import {
  type InferOutput,
  maxLength,
  minLength,
  pipe,
  regex,
  string,
  trim,
} from "valibot";

/**
 * ひらがな
 */
export const hiraganaSchema = pipe(
  string("文字列で入力してください。"),
  trim(),
  minLength(1, "1文字以上で入力してください。"),
  maxLength(100, "100文字以内で入力してください。"),
  regex(/^[ぁ-んー 　]+$/, "ひらがなで入力してください。"),
);
export type HiraganaSchemaType = InferOutput<typeof hiraganaSchema>;

/**
 * 全角・半角カナ
 */
export const kanaSchema = pipe(
  string(),
  trim(),
  maxLength(100),
  regex(/^[ｦ-ﾟ ァ-ヺー　]+$/, "カナで入力してください。"),
);
export type KanaSchemaType = InferOutput<typeof kanaSchema>;

/**
 * 全角カナ
 */
export const zenKanaSchema = pipe(
  string(),
  trim(),
  maxLength(100),
  regex(/^[！-～ァ-ヺー　]+$/, "全角カナで入力してください。"),
);
export type ZenKanaSchemaType = InferOutput<typeof zenKanaSchema>;

/**
 * 半角カナ
 */
export const hanKanaSchema = pipe(
  string(),
  trim(),
  regex(/^[\x20-\x7Eｦ-ﾟ ]+$/, "半角カナで入力してください。"),
);
export type HanKanaSchemaType = InferOutput<typeof hanKanaSchema>;
