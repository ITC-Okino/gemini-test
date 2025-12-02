import type { ArrayOperationSchemaType } from "@/core/lib/valibot/schemas/operation";
import type { ChildGender, Gender } from "@/db";
import type { LucideIcon } from "lucide-react";
import type { WritableAtom } from "nanostores";
import type React from "react";
import type { JSX } from "react";

export type FormMode = "display" | "edit" | "create";

export type SelectOption = {
  id: string;
  name: string;
  icon?: LucideIcon;
  node?: React.ReactNode; // nameの代わりにNodeを表示する場合
  subText?: string; // ラジオボタンなどで表示する補足テキスト
};

type FieldCommonProperty = {
  label?: string;
  placeholder?: string;
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  displayFn?: (value: any) => string | React.ReactNode;
  // 必須マークを表示する。"showAlways"は必須マークを表示しないが、常に表示する。
  required?: boolean;
  subText?: string | React.ReactNode; // 補足テキスト
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  subTextDynamic?: (value: any) => string | React.ReactNode; // 入力値に応じて補足テキストを表示する
  store?: WritableAtom; // 変更値を格納するatom
  onCancel?: () => void; // キャンセル時のコールバック
  createOnly?: boolean; // 新規作成時のみ表示する。編集や表示時には無視する。
  prefix?: string; // formの前に表示する文字列
  postFix?: string; // formの後に表示する文字列
  toast?: {
    title: string;
    description?: string;
  }; // トースト表示時のラベル。こちらがあればこれを優先して表示する
  onSaveSuccess?: (result: unknown) => void; // 編集完了時のコールバック
  hideSaveButton?: boolean; // 保存ボタンを表示したくないときに設定する
  hideClearButton?: boolean; // クリアして保存ボタンを表示したくないときに設定する
  hideEditButton?: boolean; // 編集ボタンを表示したくないときに設定する
  readOnly?: boolean; // 編集不可
};

// グループ
export type FieldGroupProperty = {
  type: "group";
  fields: Record<string, FieldProperty>;
  groupDescription?: React.ReactNode; // グループのトップに表示する文字列
  mini?: boolean; // グループを小さく表示する
} & FieldCommonProperty;

// シンプルなテキスト入力用の配列
export type FieldSimpleArrayProperty = {
  type: "simple-array";
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  dynamicSubText?: (value: any) => string; // 入力値に応じてサブテキストを表示する
  item: FieldTextProperty;
  addItemLabel?: string; // 追加ボタンのラベル
} & FieldCommonProperty;

// 子供の生年月日と性別を登録する配列
export type FieldBirthdayArrayProperty = {
  type: "birthday-array";
  description?: string | React.ReactNode; // フィールドの説明
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  dynamicSubText?: (value: any) => string; // 入力値に応じてサブテキストを表示する
  item: {
    dateOfBirth: FieldYMDProperty;
    gender: {
      displayFn: (value: Gender | ChildGender | null) => string;
    } & FieldRadioProperty;
  };
  addItemLabel?: string; // 追加ボタンのラベル
} & FieldCommonProperty;

// Array
// 配列Objectには、idフィールドとarrayOperationフィールドが必須
// displayFnはレコード毎の表示。
export type FieldArrayProperty = {
  type: "array";
  allow: {
    append: boolean;
    remove: boolean;
    update: boolean;
  };
  popover: (props: {
    name: string;
    operation: ArrayOperationSchemaType;
    onSave: (item: { id?: string; name?: string }) => void;
    // biome-ignore lint/suspicious/noExplicitAny: <explanation>
    defaultValue?: any;
  }) => JSX.Element; // レコードの入力フォーム
} & FieldCommonProperty;

// タイトルのみの表示
type FieldTitleProperty = {
  type: "title";
} & FieldCommonProperty;

// 表示専用。編集画面でも表示のみ
export type FieldDisplayProperty = {
  type: "display";
  kind?: "text" | "separator" | "h1" | "h2" | "h3" | "description";
  description?: string | React.ReactNode; // 説明テキスト
} & FieldCommonProperty;

// 隠し項目
export type FieldHiddenProperty = {
  type: "hidden";
} & FieldCommonProperty;

// テキスト入力
export type FieldTextProperty = {
  type: "text" | "email" | "tel" | "url" | "number";
  step?: string;
  pattern?: string; // 正規表現
  converter?: (value: string) => string; // 入力値の変換。半角・全角変換など
  min?: number; // 最小値
  max?: number; // 最大値
} & FieldCommonProperty;

// テキストエリア入力
export type FieldTextareaProperty = {
  type: "textarea";
} & FieldCommonProperty;

// リッチテキスト入力
export type FieldRichTextProperty = {
  type: "richtext";
  nameText?: string; // テキスト内容を保持するフィールド名
  onEdit: (contents: string | null, text: string | null) => void; // 編集時のコールバック
  buttonLabel?: string; // 編集ボタンのラベル
  buttonIcon?: React.ReactNode; // 編集ボタンのアイコン
} & FieldCommonProperty;

// Select
export type FieldSelectProperty = {
  type: "select";
  addNewRoute?: string;
  options?: SelectOption[];
  valueType: "string" | "number" | { key: string }; // 選択値を保持する形式。objectの場合、keyに値を設置する。
  hideEmptyOption?: boolean; // 必須フィールドでなくても「未選択」オプションを非表示にする
} & FieldCommonProperty;

// Multi Select
type FieldMultiSelectProperty = {
  type: "multi_select";
  options?: SelectOption[];
  fetcher?: (keyword: string) => SelectOption[]; // キーワード検索用
  valueType: "string" | "number" | { key: string }; // 選択値を保持する形式。objectの場合、keyに値をセットする。
} & FieldCommonProperty;

// combobox
export type FieldComboboxProperty = {
  type: "combobox";
  options?: SelectOption[];
  combobox: (props: {
    name: string;
    value?: string;
    defaultName?: string;
    options?: SelectOption[];
    onChangeValue: (value: string) => void;
  }) => JSX.Element; // 利用するコンボボックスコンポーネント
} & FieldCommonProperty;

// radio
export type FieldRadioProperty = {
  type: "radio";
  options: (SelectOption & { subText?: string })[];
  valueType: "string" | "number" | { key: string }; // 選択値を保持する形式。objectの場合、keyに値をセットする。
  orientation?: "vertical" | "horizontal" | "horizontal-2col"; // デフォルトはvertical。horizontal-2colは横2列表示
  onValueChange?: (value: string) => void;
} & FieldCommonProperty;

// Date
export type FieldDateProperty = {
  type: "date";
} & FieldCommonProperty;

// YMD
export type FieldYMDProperty = {
  labels?: {
    year: string;
    month: string;
    day: string;
  };
  placeholders?: {
    year?: string;
    month?: string;
    day?: string;
  };
  type: "ymd";
} & FieldCommonProperty;

// 入力フォームと選択オプションのセット
export type FieldInputWithOptionProperty = {
  prefix: React.ReactNode;
  type: "input-with-option";
  input: {
    type: "text" | "email" | "tel" | "url" | "number";
    step?: string;
    pattern?: string; // 正規表現
    converter?: (value: string) => string; // 入力値の変換。半角・全角変換など
    min?: number; // 最小値
    max?: number; // 最大値
  };
  options: SelectOption[];
  // 表示時のフォーマット
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  displayFn: (value: any) => string | React.ReactNode;
} & FieldCommonProperty;

// Address
export type FieldAddressProperty = {
  labels?: {
    title: string;
    zip: string;
    address1: string;
    address2: string;
  };
  placeholders?: {
    zip?: string;
    address1?: string;
    address2?: string;
  };
  requires?: {
    zip?: boolean;
    address1?: boolean;
    address2?: boolean;
  };
  type: "address";
} & FieldCommonProperty;

// Checkbox
export type FieldCheckboxProperty = {
  type: "checkbox";
  checkboxLabel?: string | React.ReactNode; // フォームのタイトルとチェックボックスのラベルが異なる場合に指定する。未指定の場合は、フォームのタイトルをチェックボックスのラベルとする。
  hideLeftSpacing?: boolean; // 左側のスペーシングを隠すかどうか
} & FieldCommonProperty;

// Avatar
type FieldAvatarProperty = {
  type: "avatar";
} & FieldCommonProperty;

// Files
type FieldFilesProperty = {
  type: "files";
} & FieldCommonProperty;

// File
type FieldFileProperty = {
  type: "file";
} & FieldCommonProperty;

// Status
type FieldStatusProperty = {
  type: "status";
} & FieldCommonProperty;

// 画像
export type FieldImageProperty = {
  type: "image";
  description?: string;
  uploadPath: string;
  onEdit: (url: string) => void; // 編集時のコールバック
  onDelete: () => void; // 削除時のコールバック
} & FieldCommonProperty;

// 利用者向けAddress
export type FieldUserAccountAddressProperty = {
  type: "user-account-address";
} & FieldCommonProperty;

// チェックボックスのリスト
export type FieldCheckboxListProperty = {
  type: "checkbox-list";

  // チェックボックスとして表示する要素の配列
  // { id: 'formで使うname属性', name: '個別のラベルに表示する文字列' } の形式
  items: SelectOption[];

  // 中黒で連結して単一文字列として表示する
  displayFn: (value: Record<string, boolean>) => string | React.ReactNode;

  // 左側のボーダーを隠すかどうか
  hideLeftBorder?: boolean;
} & FieldCommonProperty;

// 銀行口座
export type FieldBankAccountProperty = {
  type: "bank-account";
} & FieldCommonProperty;

// 位置情報
export type FieldMapPositionProperty = {
  type: "map-position";
} & FieldCommonProperty;

export type FieldProperty =
  // 複数項目のグルーピングで利用する
  | FieldGroupProperty
  | FieldTitleProperty
  | FieldHiddenProperty
  | FieldDisplayProperty
  | FieldTextProperty
  | FieldTextareaProperty
  | FieldRichTextProperty
  | FieldSelectProperty
  | FieldMultiSelectProperty
  | FieldComboboxProperty
  | FieldRadioProperty
  | FieldDateProperty
  | FieldYMDProperty
  | FieldAddressProperty
  | FieldCheckboxProperty
  | FieldAvatarProperty
  | FieldFilesProperty
  | FieldFileProperty
  | FieldStatusProperty
  | FieldSimpleArrayProperty
  | FieldBirthdayArrayProperty
  | FieldArrayProperty
  | FieldImageProperty
  | FieldUserAccountAddressProperty
  | FieldCheckboxListProperty
  | FieldInputWithOptionProperty
  | FieldBankAccountProperty
  | FieldMapPositionProperty;

export type FieldsDef = Record<string, FieldProperty>;

export type ObjectDef = {
  title: string;
  description?: string;
  fields: FieldsDef;
};
