"use client";

import type { DataTableToolbarItems } from "@/core/types/data-table";
import type { Table } from "@tanstack/react-table";
import { Search, X } from "lucide-react";

import { Button } from "@/core/components/ui/button";
import { Input } from "@/core/components/ui/input";
import { Checkbox } from "../ui/checkbox";
import { DataTableFacetedFilter } from "./data-table-faceted-filter";
import { DataTableViewOptions } from "./data-table-view-options";
import { useSearchParamsRefresh } from "./use-search-params-refresh";

interface DataTableToolbarProps<TData> {
  table: Table<TData>;
  toolbarItems: DataTableToolbarItems;
  showSearchButton?: boolean;
  disableViewOptions?: boolean; // 表示オプションを表示しない場合
}

export function DataTableToolbar<TData>({
  table,
  toolbarItems,
  showSearchButton,
  disableViewOptions,
}: DataTableToolbarProps<TData>) {
  const { isPending, searchParams, refreshWithSearchParam } =
    useSearchParamsRefresh();

  // 検索条件がセットされているかどうか。
  const isFiltered = Boolean(
    toolbarItems?.find((item) => searchParams?.has(item.name)),
  );
  return (
    <div className="flex items-center justify-between p-1">
      <div className="flex flex-1 flex-col flex-wrap items-start gap-2 md:flex-row md:items-center">
        {toolbarItems?.map((item) => {
          const searchParam = searchParams?.get(item.name);
          return item.type === "search" ? (
            <form
              className="w-full md:w-72"
              key={item.name}
              onSubmit={(e) => {
                e.preventDefault();
                //@ts-ignore
                const value = document.getElementById(item.name)?.value as
                  | string
                  | undefined;
                if (value && typeof value === "string" && value.length > 0) {
                  refreshWithSearchParam({
                    appends: [
                      {
                        name: item.name,
                        values: [value],
                      },
                    ],
                    // ページング情報をクリア
                    deletes: ["page", "pageSize"],
                  });
                } else {
                  // 検索条件のクリア
                  refreshWithSearchParam({
                    deletes: [item.name],
                  });
                }
              }}
            >
              <div className="flex w-full gap-2">
                <Input
                  className="h-8 w-full md:w-72"
                  defaultValue={
                    //フィルターされているキーワードをセット
                    // (table.getColumn(item.name)?.getFilterValue() as string) ?? ""
                    searchParam ?? ""
                  }
                  disabled={isPending}
                  id={item.name}
                  name={item.name}
                  placeholder={item.placeholder}
                  type="search"
                />
                {showSearchButton ? (
                  <Button
                    className="h-8 gap-1 px-2 lg:px-3"
                    type="submit"
                    size="sm"
                    disabled={isPending}
                  >
                    <Search className="size-4" />
                    <span>検索</span>
                  </Button>
                ) : null}
              </div>
            </form>
          ) : item.type === "faceted" ? (
            <DataTableFacetedFilter
              column={table.getColumn(item.name)}
              disabled={isPending}
              key={item.name}
              options={item.options}
              singleSelect={item.singleSelect}
              title={item.title}
              onChangeValue={(values) => {
                // 検索条件をクリア
                if (!values || values.length === 0) {
                  refreshWithSearchParam({
                    deletes: [item.name, "page", "pageSize"],
                  });
                } else {
                  // 検索条件を追加
                  refreshWithSearchParam({
                    appends: [
                      {
                        name: item.name,
                        values,
                      },
                    ],
                    // ページング情報をクリア
                    deletes: ["page", "pageSize"],
                  });
                }
              }}
            />
          ) : (
            // チェックボックスフィルター
            <div className="flex items-center gap-2 p-2" key={item.name}>
              <Checkbox
                checked={searchParams?.get(item.name) === "true"}
                id={item.name}
                name={item.name}
                onCheckedChange={(checked) => {
                  if (checked !== "indeterminate") {
                    if (checked) {
                      refreshWithSearchParam({
                        appends: [
                          {
                            name: item.name,
                            values: ["true"],
                          },
                        ],
                        // ページング情報をクリア
                        deletes: ["page", "pageSize"],
                      });
                    } else {
                      refreshWithSearchParam({
                        // ページング情報とフィルタ条件をクリア
                        deletes: ["page", "pageSize", item.name],
                      });
                    }
                  }
                }}
              />
              <label
                className="font-medium text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                htmlFor={item.name}
              >
                {item.label}
              </label>
            </div>
          );
        })}
        {isFiltered && (
          <Button
            className="h-8 px-2 lg:px-3"
            disabled={isPending}
            size="sm"
            variant="destructive"
            onClick={() => {
              table.resetColumnFilters();
              refreshWithSearchParam({
                deletes: toolbarItems.map((item) => item.name),
              });
            }}
          >
            リセット
            <X className="ml-2 size-4" />
          </Button>
        )}
      </div>
      {disableViewOptions ? null : <DataTableViewOptions table={table} />}
    </div>
  );
}
