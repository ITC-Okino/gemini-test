import { dateTimeDisplayJpWithSecondFn } from "@/core/lib/display-fn";
import type { CsvFieldMap } from "@/core/types/csv";

// ポイント交換商品利用履歴のCSVダウンロード用のフィールドマップ
export const pointRewardUsageHistoryCsvMap: CsvFieldMap = [
  {
    field: "tranAt",
    label: "利用日時",
    displayFn: (value: unknown) => dateTimeDisplayJpWithSecondFn(value as Date),
  },
  {
    field: "name",
    label: "ポイント交換商品名",
  },
  {
    field: "paymentOrderId",
    label: "申し込み番号",
  },
  {
    field: "requiredPoint",
    label: "交換ポイント",
  },
];
