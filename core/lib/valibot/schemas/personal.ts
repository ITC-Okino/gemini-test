/**
 * 個人情報に関するスキーマを定義する。
 */
import "../i18n";
import "@valibot/i18n/ja/regex";
import "@valibot/i18n/ja/maxLength";
import "@valibot/i18n/ja/minLength";

import { ChildGenderEnum } from "@/db/schema/user.enum";
import {
  type InferOutput,
  array,
  check,
  enum_,
  literal,
  maxLength,
  minLength,
  nullish,
  object,
  picklist,
  pipe,
  regex,
  string,
  trim,
  union,
} from "valibot";
import { prefectureIds } from "../../options/prefecture-options";
import { nameSchema } from "./basic";
import { daySchema, monthSchema, yearSchema } from "./date";

/**
 * フルネームのスキーマ。
 */
export const fullNameSchema = pipe(string(), trim(), maxLength(100));
export type FullNameSchemaType = InferOutput<typeof fullNameSchema>;

/**
 * 電話番号のスキーマ。
 */
export const telSchema = pipe(string(), trim(), minLength(8), maxLength(100));
export type TelSchemaType = InferOutput<typeof telSchema>;

/**
 * 厳密な電話番号のスキーマ。
 * 一般固定電話の10桁、または、移動電話の11桁のみ許容する。
 */
export const telStrictSchema = pipe(
  string(),
  trim(),
  regex(/^\d{10,11}$/, "電話番号の形式が正しくありません。"),
);
export type TelStrictSchemaType = InferOutput<typeof telStrictSchema>;

/**
 * 郵便番号のスキーマ。
 */
export const zipSchema = pipe(string(), trim(), minLength(3), maxLength(10));
export type ZipSchemaType = InferOutput<typeof zipSchema>;

/**
 * 厳密な郵便番号のスキーマ（主に利用者用）。
 * 数値7桁のみ許容する。
 */
export const zipStrictSchema = pipe(
  string(),
  trim(),
  regex(/^\d{7}$/, "郵便番号の形式が正しくありません。"),
);

/**
 * 住所のスキーマ。
 */
export const addressSchema = object({
  // 郵便番号
  zip: zipStrictSchema,
  // 都道府県
  prefecture: picklist(prefectureIds, "都道府県を選択してください。"),
  // 市区町村
  city: nameSchema,
  // 町域
  address1: pipe(
    string("文字列で入力してください。"),
    trim(),
    minLength(1, "1文字以上で入力してください。"),
    maxLength(191, "入力した文字列が長すぎます"),
  ),
  // 丁目・番地
  address2: nullish(
    pipe(
      string("文字列で入力してください。"),
      trim(),
      maxLength(191, "入力した文字列が長すぎます"),
    ),
  ),
});
export type AddressSchemaType = InferOutput<typeof addressSchema>;

/**
 * 子供の生年月日と性別
 * 生年月日は年月日を個別に入力可能で、年が空文字の場合は月日も空である必要がある
 * 性別はGenderEnumのnull許可
 */
export const userChildrenSchema = array(
  object({
    dateOfBirth: pipe(
      object({
        year: union([nullish(yearSchema), literal("")]),
        month: nullish(monthSchema),
        day: nullish(daySchema),
      }),
      check(
        (data) =>
          data.year === ""
            ? !data.month && !data.day // 年が空文字の場合は月日も空である必要がある
            : !!data.month && !!data.day, // 年が入力されている場合は月日も入力されている必要がある
        "日付を正しく入力してください。",
      ),
    ),
    gender: nullish(enum_(ChildGenderEnum)),
  }),
);
