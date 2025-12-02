"use client";

import { useSearchParamsRefresh } from "@/core/components/data-table/use-search-params-refresh";
import YearMonthPicker, {
  type YearMonthPickerProps,
} from "./year-month-picker";

/**
 * [概要]
 * 対象年月の切り替えコンポーネント
 *
 * [詳細]
 * - 対象月の切り替え
 */
export function YearMonthFilter(props: YearMonthPickerProps) {
  const { refreshWithSearchParam } = useSearchParamsRefresh();

  return (
    <YearMonthPicker
      {...props}
      onChangeYearMonth={({ year, month }) => {
        props.onChangeYearMonth?.({ year, month });
        const appends: { name: string; values: string[] }[] = [];
        const deletes: string[] = ["page", "pageSize"];

        year
          ? appends.push({ name: "year", values: [year.toString()] })
          : deletes.push("year");

        month
          ? appends.push({ name: "month", values: [month.toString()] })
          : deletes.push("month");

        refreshWithSearchParam(
          { appends, deletes },
          { replace: props.replace },
        );
      }}
    />
  );
}
