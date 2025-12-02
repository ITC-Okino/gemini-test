export type CsvValidationError = {
  row: number;
  field: string;
  originalValue?: string;
  message: string;
};

// システムフィール名と、csvの日本語表記名のマップ
export type CsvFieldMap = {
  field: string; // システムフィールド名
  label: string; // csvの日本語表記名
  valueMap?: { csv: string; value: unknown }[]; // csvの値とシステムの値のマップ
  preprocess?: (value: unknown) => unknown | undefined; // csvの値を加工する関数
  displayFn?: (value: unknown) => string; // csvの値を表示する関数
}[];

type CsvRowErrorMessage = {
  field: string;
  message: string;
  originalValue?: string;
}[];

// 各レコードのカスタムバリデーター（zodでは表現できないバリデーション）
export type CsvCustomValidator = (
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  row: any,
) => CsvRowErrorMessage | null; // エラーの場合はエラーメッセージ。正常の場合はnull
