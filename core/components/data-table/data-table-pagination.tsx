import { pageSizeArray } from "@/core/types/data-table";
import type { Table } from "@tanstack/react-table";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";

import { Button } from "@/core/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/core/components/ui/select";

interface DataTablePaginationProps<TData> {
  table: Table<TData>;
  disabled?: boolean;
}

export function DataTablePagination<TData>({
  disabled,
  table,
}: DataTablePaginationProps<TData>) {
  return (
    <div className="flex items-center justify-between px-2 pb-2">
      <div className="flex-1 text-muted-foreground text-sm">
        {/* {table.getFilteredSelectedRowModel().rows.length} /{" "}
        {table.getFilteredRowModel().rows.length} 行選択中 */}
      </div>
      <div className="flex items-center space-x-7" data-testid="pagination">
        {/* 表示レコード数 */}
        <div className="flex items-center space-x-2">
          <Select
            disabled={disabled}
            value={`${table.getState().pagination.pageSize}`}
            onValueChange={(value) => {
              table.setPageSize(Number(value));
            }}
          >
            <SelectTrigger className="h-8 w-fit font-bold">
              <SelectValue placeholder={table.getState().pagination.pageSize} />
            </SelectTrigger>
            <SelectContent side="top">
              {pageSizeArray.map((pageSize) => (
                <SelectItem key={pageSize} value={`${pageSize}`}>
                  {`${pageSize} 件`}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {/* ページ位置 */}
        <div
          className="flex w-fit items-center justify-center text-base"
          data-testid="pagination-currentpage"
        >
          {table.getState().pagination.pageIndex + 1} / {table.getPageCount()}{" "}
        </div>
        {/* ページナビゲーション */}
        <div className="flex items-center space-x-2">
          <Button
            className="hidden size-8 p-0 lg:flex"
            disabled={!table.getCanPreviousPage() || disabled}
            variant="outline"
            onClick={() => table.setPageIndex(0)}
          >
            <span className="sr-only">最初のページ</span>
            <ChevronsLeft className="size-4" />
          </Button>
          <Button
            className="size-8 p-0"
            disabled={!table.getCanPreviousPage() || disabled}
            variant="outline"
            onClick={() => table.previousPage()}
          >
            <span className="sr-only">前のページ</span>
            <ChevronLeft className="size-4" />
          </Button>
          <Button
            className="size-8 p-0"
            disabled={!table.getCanNextPage() || disabled}
            variant="outline"
            onClick={() => table.nextPage()}
          >
            <span className="sr-only">次のページ</span>
            <ChevronRight className="size-4" />
          </Button>
          <Button
            className="hidden size-8 p-0 lg:flex"
            disabled={!table.getCanNextPage() || disabled}
            variant="outline"
            onClick={() => table.setPageIndex(table.getPageCount() - 1)}
          >
            <span className="sr-only">最後のページ</span>
            <ChevronsRight className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
