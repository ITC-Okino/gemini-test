import type { CsvFieldMap } from "@/core/types/csv";

// カードのCSVダウンロード用のフィールドマップ
export const sampleCardCsvMap: CsvFieldMap = [
  {
    field: "encode",
    label: "エンコード情報",
  },
  {
    field: "cardNo",
    label: "カードID",
  },
  {
    field: "pinCode",
    label: "PIN",
  },
];
