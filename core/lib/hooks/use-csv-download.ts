import type { CsvFieldMap } from "@/core/types/csv";
import { get } from "es-toolkit/compat";
import Papa from "papaparse";
import React from "react";

/**
 * csvダウンロードロジック
 */
export function useCsvDownload(props: {
  fieldMap: CsvFieldMap; // モデルのフィールドとCSVの表示用フィールドとのマッピング
  downloadFileName: string; // ファイル名全体を指定する(拡張子は含まない)
}) {
  const [loading, setLoading] = React.useState(false);
  // ファイルのダウンロード処理
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  function onDownload(data: Array<Record<string, any>>) {
    // dataをCSVに変換する
    setLoading(true);
    const flattenData =
      data.length > 0
        ? () =>
            // データが存在する場合はそのデータをCSVに変換する
            data.map((record) => {
              const flattened: Record<string, string> = {};
              for (const each of props.fieldMap) {
                const value = get(record, each.field);
                // データベースの値からCSVの値に変換する
                if (each.valueMap) {
                  const converted =
                    each.valueMap.find((v) => v.value === value)?.csv || "";
                  flattened[each.label] = converted;
                } else if (each.displayFn) {
                  flattened[each.label] = each.displayFn(value);
                } else {
                  flattened[each.label] = value;
                }
              }
              return flattened;
            })
        : () => {
            // 0件の場合はフォーマット出力用にヘッダだけの空データを出力する。
            const flattened: Record<string, string> = {};
            for (const each of props.fieldMap) {
              // データベースの値からCSVの値に変換する
              flattened[each.label] = "";
            }
            return [flattened];
          };
    const csv = Papa.unparse(flattenData());
    // for Excel
    const bom = new Uint8Array([0xef, 0xbb, 0xbf]);
    const blob = new Blob([bom, csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    document.body.appendChild(a);
    a.download = `${props.downloadFileName}.csv`;
    a.href = url;
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setLoading(false);
  }

  return {
    loading,
    onDownload,
  };
}
