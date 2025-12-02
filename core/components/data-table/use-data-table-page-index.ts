import type { PaginationState } from "@tanstack/react-table";
import React from "react";

import { useSearchParamsRefresh } from "@/core/components/data-table/use-search-params-refresh";

export function useDataTablePageIndex() {
  // pagination
  const { searchParams, refreshWithSearchParam, isPending } =
    useSearchParamsRefresh();

  const { initailPage, initialPageSize } = React.useMemo(() => {
    return {
      initailPage: Number(searchParams.get("page") ?? 0),
      initialPageSize: Number(searchParams.get("pageSize") ?? 10),
    };
  }, [searchParams]);

  const [{ pageIndex, pageSize }, setPagination] =
    React.useState<PaginationState>({
      pageIndex: Number(searchParams.get("page") ?? 0),
      pageSize: Number(searchParams.get("pageSize") ?? 10),
    });

  const pagination = React.useMemo(
    () => ({
      pageIndex,
      pageSize,
    }),
    [pageIndex, pageSize],
  );

  React.useEffect(() => {
    if (pageIndex !== initailPage || pageSize !== initialPageSize) {
      refreshWithSearchParam({
        appends: [
          {
            name: "page",
            values: [String(pageIndex)],
          },
          {
            name: "pageSize",
            values: [String(pageSize)],
          },
        ],
      });
    }
  }, [
    pageIndex,
    pageSize,
    initailPage,
    initialPageSize,
    refreshWithSearchParam,
  ]);

  return {
    isPending,
    pagination,
    setPagination,
  };
}
