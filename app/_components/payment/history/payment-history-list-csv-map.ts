import { dateTimeDisplayJpWithSecondFn } from "@/core/lib/display-fn";
import { paymentHistoryStatusOptions } from "@/core/lib/options/status-options";
import type { CsvFieldMap } from "@/core/types/csv";

// 取引履歴のCSVダウンロード用のフィールドマップ
export const paymentHistoryCsvMap: CsvFieldMap = [
  {
    field: "tranAt",
    label: "取引日時",
    displayFn: (value: unknown) => dateTimeDisplayJpWithSecondFn(value as Date),
  },
  {
    field: "paymentOrderId",
    label: "取引番号",
  },
  {
    field: "merchantCustomId",
    label: "加盟店ID",
  },
  {
    field: "merchantName",
    label: "加盟店名",
  },
  {
    field: "merchantStoreName",
    label: "店舗",
  },
  {
    field: "type",
    label: "取引種別",
    valueMap: paymentHistoryStatusOptions.map((option) => ({
      csv: option.name,
      value: option.id,
    })),
  },
  {
    field: "price",
    label: "金額",
  },
];
