import type { ColumnDef, Row } from "@tanstack/react-table";

import type { SelectOption } from "./fields";

export const pageSizeArray = [10, 50, 100, 500];
export type PageSizeEnum = 10 | 50 | 100 | 500;
export const maxPageSize = 500;

// フィルター表示の項目
type DataTableToolbarFacetedItem = {
  type: "faceted";
  title: string; // フィルターのタイトル
  name: string; // フィールドの名前
  options: SelectOption[]; // 選択肢
  singleSelect?: boolean; // 単一選択かどうか
  // showFilter?: boolean; // フィルター表示の有無
};

// 文字列検索
type DataTableToolbarSeachItem = {
  type: "search";
  name: string;
  placeholder: string;
};

// チェックボックス
type DataTableToolbarCheckboxItem = {
  type: "checkbox";
  name: string;
  label: string;
  defaultChecked: boolean;
};

type DataTableToolbarItem =
  | DataTableToolbarFacetedItem
  | DataTableToolbarSeachItem
  | DataTableToolbarCheckboxItem;

// データテーブルのツールバーに表示する内容
export type DataTableToolbarItems = DataTableToolbarItem[];

// データテーブルの選択行に対するアクション
export type DataTableSelectedRowAction<TData> = (props: {
  rows: TData[];
  onClearSelection: () => void;
}) => React.ReactNode;

// 各行のアクション
type DataTableRowAction<T> = {
  icon?: React.ReactNode;
  title: string;
  className?: string;
  onClick: (row: Row<T>) => void;
};

export type DataTableRowActionsType<T> = DataTableRowAction<T>[];

export type DataTableConfig<T> = {
  toolbarItems: DataTableToolbarItems;
  columns: ColumnDef<T>[];
};
