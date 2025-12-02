import type {
  CsvCustomValidator,
  CsvFieldMap,
  CsvValidationError,
} from "@/core/types/csv";
import Encoding from "encoding-japanese";
import { set } from "es-toolkit/compat";
import { useRouter } from "next/navigation";
import Papa from "papaparse";
import React from "react";

import { useToast } from "@/core/components/ui/use-toast";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { safeParse } from "valibot";
import type { ValibotSchema } from "../valibot/type";

// 一括アップロード件数の上限
const maxUploadRecordCount = 999;

/**
 * CSVファイルアップロードロジック
 * @param props
 * @returns
 */
export function useCsvUpload(props: {
  // ファイル選択用のinputのID
  inputFileSelectorId: string;
  models: {
    create: ValibotSchema;
    update?: ValibotSchema;
  };
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  action: (props: { data: any; updateKeys?: { [x: string]: any } }) => Promise<
    // biome-ignore lint/suspicious/noExplicitAny: <explanation>
    | { ok: true; data?: any }
    | {
        ok: false;
        cause: ErrorResponseBody;
      }
  >;
  // 更新のキーとなる値
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  updateKeys?: { [x: string]: any };
  fieldMap: CsvFieldMap;
  onUploadSuccess: () => void;
  validator?: CsvCustomValidator; // エラーの場合はエラーメッセージの配列。正常の場合はnull
}) {
  const [isFetching, setIsFetching] = React.useState(false);
  const [isPending, startTransition] = React.useTransition();
  const isLoading = isFetching || isPending;
  const router = useRouter();
  const { toast } = useToast();

  // csvをJSON変換したファイルを保持
  const [parsed, setParsed] =
    React.useState<Record<string, string | number | boolean>[]>();
  // データ送信用。CSVの値をDBの値に変換後
  const [converted, setConverted] = React.useState<Record<string, unknown>[]>();

  // CSVをJSON変換した時のエラーを表示
  const [parsedErrors, setParsedErrors] = React.useState<Papa.ParseError[]>();

  // CSVのバリデーションエラーを表示
  const [validationErrors, setValidationErrors] =
    React.useState<CsvValidationError[]>();

  // CSVアップロード結果を表示
  const [csvUploadResult, setCsvUploadResult] = React.useState<
    | { success: true }
    | {
        success: false;
        title: string;
        description?: string;
        index?: number;
      }
  >();

  // CSVアップロードボタンを押した時の処理。
  // テキストで読み込み、CSVからJSONに変換する。
  function onSelectFile(onParsed: () => void) {
    // 前回の処理内容をリセット
    setParsed(undefined);
    setConverted(undefined);
    setParsedErrors(undefined);
    setValidationErrors(undefined);
    setCsvUploadResult(undefined);

    const input = document.getElementById(props.inputFileSelectorId);
    if (input) {
      // nodeをクローンしてリプレースしておかないと、２回目のピックが動作しない
      const elClone = input.cloneNode(true);
      input.parentNode?.replaceChild(elClone, input);
      input.onchange = (event: Event) => {
        if (event.target) {
          // @ts-ignore
          const file = event.target.files[0];
          const reader = new FileReader();
          reader.onload = async (e) => {
            try {
              //@ts-ignore
              const codes = new Uint8Array(e.target.result);
              if (codes) {
                // 文字コードを変換。SJISをUNICODEに変換する。
                const detectedEncoding = Encoding.detect(codes);
                if (detectedEncoding) {
                  // 文字コードを変換。SJISをUNICODEに変換する。
                  const unicodeString = Encoding.convert(codes, {
                    to: "UNICODE",
                    from: detectedEncoding,
                    type: "string",
                  });
                  // CSVをJSONに変換
                  const parsed = Papa.parse<Record<string, string>>(
                    unicodeString,
                    {
                      header: true,
                      skipEmptyLines: true,
                      transformHeader(header) {
                        return (
                          props.fieldMap.find((each) => each.label === header)
                            ?.field ?? ""
                        );
                      },
                    },
                  );

                  // JSON変換エラー
                  if (parsed.errors && parsed.errors.length > 0) {
                    setParsedErrors(parsed.errors);
                    onParsed();
                    return;
                  }

                  // バリデーション処理
                  const errors: CsvValidationError[] = [];
                  if (parsed.data.length > maxUploadRecordCount) {
                    errors.push({
                      row: 0,
                      field: "",
                      message: `一括登録件数が上限(${maxUploadRecordCount}件)を超えています。`,
                    });
                    setValidationErrors(errors);
                    onParsed();
                    return;
                  }

                  // CSVからDB用に変換後
                  const converted = parsed.data.map((row) => {
                    const convertedRow: Record<string, unknown> = {};
                    for (const map of props.fieldMap) {
                      if (row[map.field]) {
                        // 変換が必要な場合は変換する。
                        if (map.valueMap) {
                          const value = map.valueMap.find(
                            (v) => v.csv === row[map.field],
                          )?.value;
                          // 値が存在しない場合はNOT_FOUNDを入れる
                          convertedRow[map.field] = value ?? "NOT_FOUND";
                        } else if (map.preprocess) {
                          // 値加工処理が存在知る場合は処理する。
                          convertedRow[map.field] = map.preprocess(
                            row[map.field],
                          );
                        } else {
                          convertedRow[map.field] = row[map.field];
                        }
                      }
                    }
                    // .区切りのキーをネストされたオブジェクトに変換
                    const nested = dotKeyToNestedObject(convertedRow);
                    return nested;
                  });
                  converted.forEach((row, index) => {
                    // 新規用、または更新用のバリデーションを実施。
                    const validationResult =
                      row.id && props.models.update // idと更新用モデルがある場合は更新用モデルでバリデーションする。
                        ? safeParse(props.models.update, row)
                        : safeParse(props.models.create, row);
                    if (!validationResult.success) {
                      // エラー毎に行を追加
                      for (const each of validationResult.issues) {
                        // 元々の入力値の参照までのオブジェクトパスを取得
                        const field =
                          each.path?.map((path) => path.key).join(".") || "";

                        // 元々の入力値（変換前）を取得
                        const originalValue = each.input?.toString();

                        errors.push({
                          row: index + 2, // 1行目はヘッダーなので、2行目から
                          originalValue,
                          field,
                          message: each.message,
                        });
                      }
                    }
                    // カスタムバリデーション
                    if (props.validator) {
                      const customValidationResult = props.validator(row);
                      if (
                        customValidationResult &&
                        customValidationResult.length > 0
                      ) {
                        for (const result of customValidationResult) {
                          const originalValue =
                            parsed.data[index][result.field];

                          errors.push({
                            row: index + 2, // 1行目はヘッダーなので、2行目から
                            originalValue,
                            field: result.field,
                            message: result.message,
                          });
                        }
                      }
                    }
                  });

                  if (errors.length > 0) {
                    // エラー
                    // フィールド名を変換
                    const convertedErrors: CsvValidationError[] = errors.map(
                      (each) => ({
                        row: each.row,
                        originalValue: each.originalValue,
                        field:
                          props.fieldMap.find(
                            (field) => field.field === each.field,
                          )?.label ?? each.field,
                        message: each.message,
                      }),
                    );
                    setValidationErrors(convertedErrors);
                  } else {
                    // 成功
                    setParsed(parsed.data);
                    setConverted(converted);
                  }
                  onParsed();
                }
              }
            } catch (e) {
              if (e instanceof Error) {
                setCsvUploadResult({
                  success: false,
                  title: "ファイルの読み取り時に想定外のエラーが発生しました。",
                  description: "CSVファイルの形式が正しいかご確認ください。",
                });
              }
            }
          };
          try {
            reader.readAsArrayBuffer(file);
          } catch (e) {
            // ファイル読み込みエラー
            if (e instanceof Error) {
              setCsvUploadResult({
                success: false,
                title: "ファイルの読み取り時に想定外のエラーが発生しました。",
                description: "CSVファイルの形式が正しいかご確認ください。",
              });
            }
          }
        }
      };
      input.click();
    }
  }

  // 保存ボタンを押した時の処理
  async function onSubmit() {
    setIsFetching(true);
    if (!converted) {
      setCsvUploadResult({
        success: false,
        title: "アップロードできません",
        description: "アップロードするファイルが読み込まれていません。",
      });
      return;
    }
    const res = await props.action({
      data: converted,
      updateKeys: props.updateKeys,
    });

    setIsFetching(false);

    if (res.ok) {
      // 正常終了。遷移する。
      toast({
        title: "CSV一括登録完了",
        description: "ファイルアップロードが正常に完了しました。",
      });

      startTransition(() => {
        router.refresh();
      });
      props.onUploadSuccess();
    } else {
      const data = res.cause;
      setCsvUploadResult({
        success: false,
        title: data.title,
        description: data.description,
        index: data.index,
      });
    }
  }

  return {
    parsed,
    parsedErrors,
    validationErrors,
    csvUploadResult,
    onSelectFile,
    onSubmit,
    isLoading,
  };
}

// ドット区切りのキーを入れ子のオブジェクトに変換する
// const sample: Record<string, unknown> = {
// 	"prop1.sub1.sub2": "content1",
// 	"prop1.sub1.sub3": "content2",
// 	"prop2.sub1.sub2": "content3",
// 	"prop3.array1.0.sub2": "content4",
// 	prop4: false,
// };
// =>
export function dotKeyToNestedObject(obj: Record<string, unknown>) {
  const result: Record<string, unknown> = {};
  for (const key of Object.keys(obj)) {
    set(result, key, obj[key]);
  }
  return result;
}
