import "@valibot/i18n/ja/regex";

import { type InferOutput, array, object, pipe, regex, string } from "valibot";

/**
 * カード一覧を一括アップロードする際のモデル
 */
export const ProviderCardStockBulkUploadModel = array(
  object({
    // 数値16桁で、8始まりのカード番号
    cardNo: pipe(string(), regex(/^8\d{15}$/)),
    // 数値のみ
    pinCode: pipe(string(), regex(/^\d+$/)),
  }),
);

export type ProviderCardStockBulkUploadModelType = InferOutput<
  typeof ProviderCardStockBulkUploadModel
>;
