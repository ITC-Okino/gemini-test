import type { CsvFieldMap } from "@/core/types/csv";

/**
 * OPギフトコードのCSVフィールドマップ（サンプル用）
 *
 * サンプルCSVはギフトコードのみ。
 * 実際のCSVでは以下のフィールドもオプショナルで受け付ける:
 * - イベント名: 任意（メモ用）
 * - ポイント数: 数値（メモ用）
 * - 登録開始日時: 任意（メモ用）
 * - 登録終了日時: 任意（メモ用）
 * - 1ユーザあたりの登録上限（コード）: 任意（メモ用）
 */
export const sampleOPGiftCardCsvMap: CsvFieldMap = [
  {
    field: "giftCode",
    label: "ギフトコード",
  },
];

/** CSVのヘッダー行のラベル配列 */
export const opGiftCardCsvHeaders = sampleOPGiftCardCsvMap.map(
  (item) => item.label,
);

/** ギフトコードのフィールド名 */
export const GIFT_CODE_FIELD = "giftCode";
