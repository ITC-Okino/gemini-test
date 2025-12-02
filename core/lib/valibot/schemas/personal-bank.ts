/**
 * 銀行口座関係の個人情報に関するスキーマを定義する。
 */
import "../i18n";
import "@valibot/i18n/ja/regex";
import "@valibot/i18n/ja/maxLength";
import "@valibot/i18n/ja/minLength";

import { BankAccountTypeEnum } from "@/db/schema/common.enum";
import {
  type InferOutput,
  maxLength,
  enum as nativeEnum,
  object,
  optional,
  pipe,
  regex,
  string,
  trim,
} from "valibot";
import { cuidSchema } from "./basic";

/**
 * 銀行コードのスキーマ。
 */
export const bankCodeSchema = pipe(
  string("銀行コードを選択または入力してください。"),
  trim(),
  regex(/^\d{4}$/, "銀行コードは4桁の数字で入力してください。"),
);
export type BankCodeSchemaType = InferOutput<typeof bankCodeSchema>;

/**
 * 支店コードのスキーマ。
 */
export const branchCodeSchema = pipe(
  string("支店コードを選択または入力してください。"),
  trim(),
  regex(/^\d{3}$/, "支店コードは3桁の数字で入力してください。"),
);
export type BranchCodeSchemaType = InferOutput<typeof branchCodeSchema>;

/**
 * 口座番号の種類。
 */
export const accountTypeSchema = nativeEnum(
  BankAccountTypeEnum,
  "普通または当座を選択してください。",
);
export type AccountTypeSchemaType = InferOutput<typeof accountTypeSchema>;

/**
 * 口座番号のスキーマ。
 */
export const accountNumberSchema = pipe(
  string("文字列で入力してください。"),
  trim(),
  regex(/^\d{5,7}$/, "口座番号は5桁以上7桁以下の数字で入力してください。"),
);
export type AccountNumberSchemaType = InferOutput<typeof accountNumberSchema>;

/**
 * 口座名義人のスキーマ。
 *
 * @see https://biz.moneyforward.com/support/expense/faq/user/o07.html
 */
export const bankAccountNameSchema = pipe(
  string("文字列で入力してください。"),
  trim(),
  maxLength(38), // ペイジェント支払い代行の仕様より38文字とする
  regex(/^[0-9A-Zｦｱ-ﾟ().ｰ/, ]+$/, "正しい名義人カナの形式で入力してください。"),
);
export type BankAccountNameSchemaType = InferOutput<
  typeof bankAccountNameSchema
>;

/**
 * 銀行口座
 */
export const bankAccountSchema = object({
  id: optional(cuidSchema),
  bankCode: bankCodeSchema,
  branchCode: branchCodeSchema,
  accountType: accountTypeSchema,
  accountNumber: accountNumberSchema,
  accountName: bankAccountNameSchema,
});
export type BankAccountSchemaType = InferOutput<typeof bankAccountSchema>;
