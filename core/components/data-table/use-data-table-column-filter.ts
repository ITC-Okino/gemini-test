import type { DataTableToolbarItems } from "@/core/types/data-table";
import type { ColumnFiltersState } from "@tanstack/react-table";
import { useSearchParams } from "next/navigation";
import React from "react";

/**
 * SearchParamsからフィルター条件の初期値をセットする。
 * @param param0
 * @returns
 */
export function useDataTableColumnFilter({
  toolbarItems,
}: {
  toolbarItems?: DataTableToolbarItems;
}) {
  const searchParams = useSearchParams();
  const initilaColumns: ColumnFiltersState = React.useMemo(() => {
    const columns: ColumnFiltersState = [];
    toolbarItems?.map((each) => {
      const values = searchParams?.getAll(each.name) ?? [];
      if (values && values.length > 0) {
        columns.push({
          id: each.name,
          value: values,
        });
      }
    });
    return columns;
  }, [searchParams, toolbarItems]);

  return {
    initilaColumns,
  };
}
