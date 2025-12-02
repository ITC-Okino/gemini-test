import {
  type InferOutput,
  array,
  number,
  object,
  optional,
  string,
} from "valibot";

/**
 * OPギフトコード一覧を一括アップロードする際のモデル
 *
 * CSVフォーマット:
 * - イベント名: 任意
 * - ギフトコード: 文字列
 * - ポイント数: 数値
 * - 登録開始日時: 任意（使用しない）
 * - 登録終了日時: 任意（使用しない）
 * - 1ユーザあたりの登録上限（コード）: 任意（使用しない）
 */
export const OPGiftCardBulkUploadModel = array(
  object({
    // ギフトコード
    giftCode: string(),
    // ポイント数（任意）
    point: optional(number()),
  }),
);

export type OPGiftCardBulkUploadModelType = InferOutput<
  typeof OPGiftCardBulkUploadModel
>;
