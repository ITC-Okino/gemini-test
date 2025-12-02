/**
 * 決済システムに関するスキーマを定義する。
 */
import "../i18n";
import "@valibot/i18n/ja/regex";
import "@valibot/i18n/ja/minLength";

import {
  PaymentMethodTypeEnum,
  PaymentStatusEnum,
  PaymentTransactionOperationTypeEnum,
  PaymentTransactionTypeEnum,
  PaymentTransactionVolumeTypeEnum,
  PaymentTypeEnum,
} from "@/db/enum";
import {
  type InferOutput,
  cuid2,
  enum_,
  maxLength,
  minLength,
  number,
  pipe,
  regex,
  string,
  transform,
  trim,
  union,
} from "valibot";

/**
 * 精算レートのスキーマ。
 * 0.00 - 100.00までのテキスト。（小数点は下2桁まで）
 */
export const settlementRateSchema = pipe(
  union([string(), number()]),
  transform((value) => (typeof value === "string" ? value : String(value))),
  regex(
    /^\d{1,2}(\.\d{1,2})?$/,
    "0.00から99.99までの間で数値で入力してください。",
  ),
);
export type SettlementRateSchemaType = InferOutput<typeof settlementRateSchema>;

/**
 * カード番号のスキーマ。
 * 数字16桁。
 */
export const cardNoSchema = pipe(
  string(),
  regex(/^\d{16}$/, "カード番号は16桁の数字で入力してください。"),
);
export type CardNoSchemaType = InferOutput<typeof cardNoSchema>;

/** PINコード
 * 4桁から6桁の英数字。
 */
export const pinCodeSchema = pipe(
  string(),
  regex(
    /^[0-9A-Za-z]{4,6}$/,
    "PINコードは4桁から6桁の英数字で入力してください。",
  ),
);
export type PinCodeSchemaType = InferOutput<typeof pinCodeSchema>;

/**
 * カードトークンのスキーマ。
 * 24桁の文字。
 */
export const cardTokenSchema = pipe(
  string(),
  regex(/^.{24}$/, "カードトークンは24桁の文字で入力してください。"),
);
export type CardTokenSchemaType = InferOutput<typeof cardTokenSchema>;

/** 注文番号 */
export const orderNoSchema = pipe(
  string(),
  regex(/^\d{15}$/, "15桁の数字を入力してください"),
);

/** 要求番号 */
export const reqNoSchema = pipe(
  string(),
  regex(/^\d{6}$/, "6桁の数字を入力してください"),
);

/**
 * 取引IDのスキーマ。
 */
export const transactionIdSchema = pipe(
  string(),
  cuid2("取引IDの形式が不正です。"),
);
export type TransactionIdSchemaType = InferOutput<typeof transactionIdSchema>;

/**
 * 端末IDのスキーマ。
 */
export const terminalIdSchema = pipe(
  string(),
  trim(),
  minLength(13, "端末IDは13桁で入力してください。"),
  maxLength(13, "端末IDは13桁で入力してください。"),
  regex(/^[0-9]+$/, "端末IDは全て数字である必要があります。"),
);
export type TerminalIdSchemaType = InferOutput<typeof terminalIdSchema>;

/**
 * 決済種別のスキーマ。
 */
export const paymentTypeSchema = enum_(PaymentTypeEnum);
export type PaymentTypeSchemaType = InferOutput<typeof paymentTypeSchema>;

/**
 * 決済方法のスキーマ。
 */
export const paymentMethodTypeSchema = enum_(PaymentMethodTypeEnum);
export type PaymentMethodTypeSchemaType = InferOutput<
  typeof paymentMethodTypeSchema
>;

/**
 * 決済処理ステータスのスキーマ。
 */
export const paymentStatusSchema = enum_(PaymentStatusEnum);
export type PaymentStatusSchemaType = InferOutput<typeof paymentStatusSchema>;

/**
 * 決済詳細の種別のスキーマ。
 */
export const paymentTransactionTypeSchema = enum_(PaymentTransactionTypeEnum);
export type PaymentTransactionTypeSchemaType = InferOutput<
  typeof paymentTransactionTypeSchema
>;

/**
 * 決済方法のスキーマ。
 */
export const paymentTransactionOperationTypeSchema = enum_(
  PaymentTransactionOperationTypeEnum,
);
export type PaymentTransactionOperationTypeSchemaType = InferOutput<
  typeof paymentTransactionOperationTypeSchema
>;

/**
 * 取引量のスキーマ。
 */
export const paymentTransactionVolumeSchema = number();
export type PaymentTransactionVolumeSchemaType = InferOutput<
  typeof paymentTransactionVolumeSchema
>;

/**
 * 取引量の種別のスキーマ。
 */
export const paymentTransactionVolumeTypeSchema = enum_(
  PaymentTransactionVolumeTypeEnum,
);
export type paymentTransactionVolumeTypeSchemaType = InferOutput<
  typeof paymentTransactionVolumeTypeSchema
>;
