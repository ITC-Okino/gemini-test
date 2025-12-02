import { cuidSchema } from "@/core/lib/valibot/schemas/basic";
import { number, object, optional, pipe, regex, string, union } from "valibot";
import type { InferInput, InferOutput } from "valibot";

/**
 * 精算対象日のバリデーションスキーマ
 * yyyyMMdd形式の8桁の数字であることを確認する
 */
export const settlementDailyDateSchema = pipe(
  string(),
  regex(/^\d{8}$/, "精算対象日はyyyyMMdd形式の8桁の数字で入力してください"),
);

/**
 * 精算対象日の型。
 */
export type SettlementDailyDate = InferOutput<typeof settlementDailyDateSchema>;

/**
 * 精算対象年月のバリデーションスキーマ。
 */
export const settlementPeriodicDateSchema = object({
  from: settlementDailyDateSchema,
  to: settlementDailyDateSchema,
});

/**
 * 精算対象年月の型。
 */
export type SettlementPeriodicDate = InferOutput<
  typeof settlementPeriodicDateSchema
>;

/**
 * 精算データの生成リクエストのバリデーションスキーマ
 */
export const creatingPaymentSettlementSchema = object({
  merchantId: cuidSchema,
  periodicDate: settlementPeriodicDateSchema,
  periodicCarryoverThreshold: optional(union([string(), number()])),
});

/**
 * 精算データの生成リクエストの型
 */
export type CreatingPaymentSettlement = InferInput<
  typeof creatingPaymentSettlementSchema
>;

/**
 * 精算データの発行番号を生成する。
 *
 * timeStamp(13桁) + ランダム数字(7桁) で20桁の数字にする
 *
 * @example
 * ```ts
 * const issueNumber = createIssueNumber(); // 👉 e.g "17173024000000000000"
 * ```
 */
export function createIssueNumber() {
  // timestamp(13桁) を生成
  const timestamp = new Date() // NOTE: getTime() は UTC の時間を返すため luxon は使用しない
    .getTime()
    .toString()
    .padEnd(13, "0");

  // 7桁のランダム数字を生成
  const random = Math.floor(Math.random() * 10000000)
    .toString()
    .padEnd(7, "0");

  return `${timestamp}${random}`;
}
