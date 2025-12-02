/**
 * 汎用的なスキーマを定義する。
 */
import "../i18n";
import "@valibot/i18n/ja/maxLength";
import "@valibot/i18n/ja/minLength";
import "@valibot/i18n/ja/email";

import { YesNoUnsetEnum } from "@/db/schema/contents.enum";
import {
  type InferOutput,
  cuid2,
  email,
  enum as enum_,
  literal,
  maxLength,
  maxValue,
  minLength,
  minValue,
  nullish,
  number,
  pipe,
  regex,
  string,
  toLowerCase,
  trim,
  union,
} from "valibot";

/**
 * CUID のスキーマ
 */
export const cuidSchema = pipe(
  string(),
  trim(),
  cuid2("IDの形式が正しくありません。"),
);
export type CuidSchemaType = InferOutput<typeof cuidSchema>;

/**
 * Custom ID のスキーマ
 */
export const customIdSchema = pipe(
  string("文字列で入力してください。"),
  trim(),
  minLength(1, "1文字以上で入力してください。"),
  maxLength(100, "100文字以内で入力してください。"),
);
export type CustomIdSchemaType = InferOutput<typeof customIdSchema>;

/**
 * 地方公共団体コード6桁の数値の文字列
 */
export const localGovernmentCodeSchema = pipe(string(), trim(), minLength(6));
export type LocalGovernmentCodeSchemaType = InferOutput<
  typeof localGovernmentCodeSchema
>;

/**
 * 名前のスキーマ。（Personal 情報ではあるが、汎用的なためこちらに定義）
 */
export const nameSchema = pipe(
  string("文字列で入力してください。"),
  trim(),
  minLength(1, "1文字以上で入力してください。"),
  maxLength(100, "100文字以内で入力してください。"),
);
export type NameSchemaType = InferOutput<typeof nameSchema>;

/**
 * 数値入力のスキーマ
 */
export const numberSchema = pipe(
  number("数値を入力してください。"),
  minValue(1, "1以上の数値を入力してください。"),
);
export type NumberSchemaType = InferOutput<typeof numberSchema>;

/**
 * 数値入力（オプショナル）
 */
export const optionalAgeSchema = nullish(
  pipe(
    number("数値を入力してください。"),
    maxValue(100, "100以下の数値を入力してください。"),
  ),
);

/**
 * テキストのスキーマ。
 */
export const textSchema = pipe(
  string(),
  trim(),
  maxLength(5000, "入力した文字列が長すぎます。"),
);
export type TextSchemaType = InferOutput<typeof textSchema>;

/**
 * 説明のスキーマ。
 */
export const descriptionSchema = pipe(
  string(),
  trim(),
  maxLength(5000, "入力した文字列が長すぎます。"),
);
export type DescriptionSchemaType = InferOutput<typeof descriptionSchema>;

/**
 * 説明のスキーマ。（必須）
 */
export const requiredDescriptionSchema = pipe(
  descriptionSchema,
  minLength(1, "必須入力です。"),
);
export type RequiredDescriptionSchemaType = InferOutput<
  typeof requiredDescriptionSchema
>;

/**
 * Email のスキーマ。（サブドメイン対応済み）
 */
export const emailSchema = pipe(
  string(),
  trim(),
  toLowerCase(),
  minLength(1, "メールアドレスを入力してください。"),
  email("メールアドレスの形式が正しくありません。"),
);
export type EmailSchemaType = InferOutput<typeof emailSchema>;

/**
 * Email のスキーマ。（オプショナル、サブドメイン対応済み）
 */
export const optionalEmailSchema = pipe(
  union([
    literal(""),
    pipe(
      string(),
      trim(),
      toLowerCase(),
      email("メールアドレスの形式が正しくありません。"),
    ),
  ]),
);
export type OptionalEmailSchemaType = InferOutput<typeof optionalEmailSchema>;

/**
 * スラッグのスキーマ。
 */
export const slugSchema = pipe(
  string(),
  trim(),
  minLength(3, "スラッグは3文字以上で入力してください。"),
  maxLength(32, "スラッグは32文字以下で入力してください。"),
  regex(/^[a-z0-9-]+$/, "スラッグは英数小文字とハイフンのみ使用できます"),
);
export type SlugSchemaType = InferOutput<typeof slugSchema>;

/**
 * yes not unset のスキーマ
 */
export const yesNoUnsetSchema = enum_(YesNoUnsetEnum);
