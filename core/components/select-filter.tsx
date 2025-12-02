"use client";

import { useSearchParamsRefresh } from "@/core/components/data-table/use-search-params-refresh";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/core/components/ui/select";
import type { SelectOption } from "../types/fields";

/**
 * 選択フィルター
 */
export default function SelectFilter({
  label,
  labelHidden = false,
  searchParamName,
  placeholder,
  selected,
  options,
  allOptionHidden = false,
}: {
  label: string; // 選択リストのラベル
  labelHidden?: boolean; // ラベルを非表示にするかどうか
  searchParamName: string; // 検索パラメータ名
  placeholder: string; // 選択リストのプレースホルダー
  selected?: string;
  options: SelectOption[];
  allOptionHidden?: boolean; // すべてを選択するオプションを非表示にするかどうか
}) {
  const { refreshWithSearchParam } = useSearchParamsRefresh();

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      {!labelHidden && <span className="hidden sm:block">{label}</span>}
      <Select
        defaultValue={selected ?? "all"}
        onValueChange={(value) => {
          if (value === "all") {
            refreshWithSearchParam({
              deletes: [searchParamName],
            });
          } else {
            refreshWithSearchParam({
              appends: [{ name: searchParamName, values: [value] }],
            });
          }
        }}
      >
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {!allOptionHidden && (
            <SelectItem value="all">すべての{label}</SelectItem>
          )}
          {options.map((option) => (
            <SelectItem key={option.id} value={option.id}>
              {option.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
