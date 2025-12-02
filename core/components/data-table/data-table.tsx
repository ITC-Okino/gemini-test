"use client";

import type {
  DataTableSelectedRowAction,
  DataTableToolbarItems,
} from "@/core/types/data-table";
import type { RowSelectionState } from "@tanstack/react-table";
import {
  type ColumnDef,
  type ColumnFiltersState,
  type Row,
  type SortingState,
  type VisibilityState,
  flexRender,
  getCoreRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import * as React from "react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/core/components/ui/table";
import { cn } from "@/core/lib/utils";
import Loading from "../loading";
import { DataTablePagination } from "./data-table-pagination";
import { DataTableSelectedActions } from "./data-table-selected-actions";
import { DataTableToolbar } from "./data-table-toolbar";
import { useDataTableColumnFilter } from "./use-data-table-column-filter";
import { useDataTablePageIndex } from "./use-data-table-page-index";

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  selectedRowActions?: DataTableSelectedRowAction<TData>[];
  toolbarItems: DataTableToolbarItems;
  totalCount?: number;
  onClickRow?: (row: Row<TData>) => void;
  showSearchButton?: boolean;
  disableTable?: boolean; // テーブルを表示しない場合
  disablePagenation?: boolean; // ページングしない場合
  disableViewOptions?: boolean; // 表示オプションを表示しない場合
  noDataText?: string; // データが存在しない場合の表示テキスト
  stickyFirstColumn?: boolean; // 最初のカラムを固定するか
}

export default function DataTable<TData, TValue>({
  columns,
  data,
  selectedRowActions,
  toolbarItems,
  totalCount,
  onClickRow,
  showSearchButton,
  disableTable,
  disablePagenation,
  disableViewOptions,
  noDataText,
  stickyFirstColumn = false, // デフォルトはfalse
}: DataTableProps<TData, TValue>) {
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({});

  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});
  // filter
  const { initilaColumns } = useDataTableColumnFilter({ toolbarItems });
  const [columnFilters, setColumnFilters] =
    React.useState<ColumnFiltersState>(initilaColumns);
  const [sorting, setSorting] = React.useState<SortingState>([]);
  // pagination
  const { isPending, pagination, setPagination } = useDataTablePageIndex();

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      columnVisibility,
      rowSelection,
      columnFilters,
      pagination,
    },
    manualPagination: true,
    manualFiltering: true,
    pageCount: totalCount ? Math.ceil(totalCount / pagination.pageSize) : 1,
    enableRowSelection: true,
    // デフォルトのカラムサイズ
    defaultColumn: {
      size: 160,
      minSize: 20,
      maxSize: 400,
    },
    onPaginationChange: setPagination,
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: disablePagenation
      ? undefined
      : getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
  });

  return isPending ? (
    <Loading />
  ) : (
    <>
      {selectedRowActions && (
        <DataTableSelectedActions
          rowSelection={rowSelection}
          selectedRowActions={selectedRowActions}
          table={table}
        />
      )}
      <div className="-mt-1 overflow-hidden">
        <DataTableToolbar
          table={table}
          toolbarItems={toolbarItems}
          showSearchButton={showSearchButton}
          disableViewOptions={disableViewOptions}
        />
        {!disableTable && (
          <div className="mt-2 mb-5 overflow-hidden rounded-md border bg-background">
            <Table className="">
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header, index) => {
                      const width = header.getSize();
                      return (
                        <TableHead
                          key={header.id}
                          style={{
                            width: width === 400 ? "100%" : width,
                            minWidth: width === 400 ? "100%" : width,
                            position:
                              stickyFirstColumn && index === 0
                                ? "sticky"
                                : undefined,
                            left:
                              stickyFirstColumn && index === 0 ? 0 : undefined,
                            zIndex:
                              stickyFirstColumn && index === 0 ? 1 : undefined,
                            backgroundColor:
                              stickyFirstColumn && index === 0
                                ? "white"
                                : undefined,
                          }}
                        >
                          {header.isPlaceholder
                            ? null
                            : flexRender(
                                header.column.columnDef.header,
                                header.getContext(),
                              )}
                        </TableHead>
                      );
                    })}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows?.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow
                      className={cn("h-12", onClickRow && "cursor-pointer")}
                      data-state={row.getIsSelected() && "selected"}
                      key={row.id}
                      onClick={
                        onClickRow
                          ? (e) => {
                              //@ts-ignore
                              if (e.target.tagName === "BUTTON") {
                                // 行のボタンクリック時はそのボタンの処理を行うため、無視する。
                                return;
                              }
                              e.preventDefault();
                              e.stopPropagation();
                              onClickRow(row);
                            }
                          : undefined
                      }
                    >
                      {row.getVisibleCells().map((cell, index) => (
                        <TableCell
                          key={cell.id}
                          style={{
                            position:
                              stickyFirstColumn && index === 0
                                ? "sticky"
                                : undefined,
                            left:
                              stickyFirstColumn && index === 0 ? 0 : undefined,
                            zIndex:
                              stickyFirstColumn && index === 0 ? 1 : undefined,
                            backgroundColor:
                              stickyFirstColumn && index === 0
                                ? "white"
                                : undefined,
                          }}
                        >
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext(),
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      className="h-24 text-center"
                      colSpan={columns.length}
                    >
                      {noDataText ? noDataText : "まだデータがありません"}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}
        {!disablePagenation && <DataTablePagination table={table} />}
      </div>
    </>
  );
}
