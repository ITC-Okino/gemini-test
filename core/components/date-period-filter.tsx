"use client";

/**
 * 使い方
 *
 * 1. searchParamsにfrom, to, periodを指定。
 * type Props = {
 *  searchParams: Promise<{
 *    period?: string;
 *    from?: string;
 *    to?: string;
 *  }>;
 * };
 *
 * 2. searchParamsからfrom, to, periodを取得。
 * const { from, to, period } = {
 *   from: searchParams.from ? new Date(Number(searchParams.from)) : undefined,
 *   to: searchParams.to ? new Date(Number(searchParams.to)) : undefined,
 *   period: searchParams.period ?? "today",
 * };
 * 3. コンポーネントにパラメータを設定する
 *
 * <DatePeriodFilter
 *   period={period as PeriodType}
 *   from={from}
 *   to={to}
 *   maxMonths={1}
 * />
 */

import { DateTime } from "@/core/lib/date";
import { useCallback } from "react";
import { cn } from "../lib/utils";
import { placeholders } from "../lib/utils/placeholders";
import { useSearchParamsRefresh } from "./data-table/use-search-params-refresh";
import { DatePickerWithRange } from "./date-picker-with-range";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";

const periods = [
  { value: "today", label: "今日" },
  { value: "yesterday", label: "昨日" },
  { value: "last7Days", label: "過去7日間" },
  { value: "last30Days", label: "過去30日間" },
  { value: "thisMonth", label: "今月" },
  { value: "lastMonth", label: "先月" },
  { value: "custom", label: "カスタム" },
] as const;

export type PeriodType = (typeof periods)[number]["value"];

type Props = {
  from?: Date;
  to?: Date;
  // 選択されている期間の種類
  period: PeriodType;
  // 期間選択できる最大月数
  maxMonths?: number;
  // Select幅を制御する値
  selectWidth?: "default" | "sm";
};

/**
 * 期間選択のSelect部分を切り出し
 *
 * @param period
 * @param selectWidth
 * @param onValueChange
 * @returns
 */
export function PeriodSelect({
  period,
  selectWidth,
}: {
  period: PeriodType;
  selectWidth?: "default" | "sm";
}) {
  const { refreshWithSearchParam } = useSearchParamsRefresh();

  const handleValueChange = useCallback(
    (value: string) => {
      if (value !== "custom") {
        const range = getPeriodRange(value as PeriodType);
        updateSearchParams({
          from: range.from,
          to: range.to,
          periodValue: value,
          refreshWithSearchParam,
        });
      } else {
        updateSearchParams({
          from: undefined,
          to: undefined,
          periodValue: value,
          refreshWithSearchParam,
        });
      }
    },
    [refreshWithSearchParam],
  );

  return (
    <Select defaultValue={period} onValueChange={handleValueChange}>
      <SelectTrigger
        className={selectWidth === "sm" ? "w-[130px]" : "w-[180px]"}
      >
        <SelectValue placeholder={placeholders.select} />
      </SelectTrigger>
      <SelectContent>
        {periods.map((period) => (
          <SelectItem key={period.value} value={period.value}>
            {period.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/**
 * カスタム期間選択部分を切り出し
 *
 * @param from
 * @param to
 * @param period
 * @param maxMonths
 * @param onSelect
 * @returns
 */
export function CustomDateRangePicker({
  from,
  to,
  period,
  maxMonths,
}: {
  from?: Date;
  to?: Date;
  period: PeriodType;
  maxMonths?: number;
}) {
  const { refreshWithSearchParam } = useSearchParamsRefresh();

  return (
    <div
      className={cn(
        "flex items-center gap-2",
        period === "custom" ? "block" : "hidden sm:block",
      )}
    >
      <DatePickerWithRange
        from={from}
        to={to}
        disabled={period !== "custom"}
        maxMonths={maxMonths}
        onSelect={(newDate) => {
          if (newDate?.from && newDate?.to) {
            updateSearchParams({
              from: newDate.from,
              to: newDate.to,
              periodValue: period,
              refreshWithSearchParam,
            });
          }
        }}
      />
    </div>
  );
}

// 検索パラメータを更新
function updateSearchParams({
  from,
  to,
  periodValue,
  refreshWithSearchParam,
}: {
  from?: Date;
  to?: Date;
  periodValue: string;
  refreshWithSearchParam: (props: {
    appends?: {
      name: string;
      values: string[];
    }[];
    deletes?: string[];
  }) => void;
}) {
  if (from && to) {
    refreshWithSearchParam({
      appends: [
        { name: "from", values: [from.getTime().toString()] },
        { name: "to", values: [to.getTime().toString()] },
        { name: "period", values: [periodValue] },
      ],
      deletes: ["page", "pageSize"],
    });
  } else {
    refreshWithSearchParam({
      appends: [{ name: "period", values: [periodValue] }],
      deletes: ["from", "to", "page", "pageSize"],
    });
  }
}

/**
 * 期間選択コンポーネント
 *
 * [詳細]
 * - 期間選択
 * - カスタム期間選択（DatePicker）
 */
export default function DatePeriodFilter(props: Props) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <span className="hidden sm:block">期間</span>
      <PeriodSelect period={props.period} selectWidth={props.selectWidth} />
      <CustomDateRangePicker
        from={props.from}
        to={props.to}
        period={props.period}
        maxMonths={props.maxMonths}
      />
    </div>
  );
}

/**
 * 期間選択の範囲を取得
 *
 * @param period
 * @returns
 */
function getPeriodRange(period: PeriodType): { from: Date; to: Date } {
  const now = DateTime.now();

  switch (period) {
    case "today":
      return {
        from: now.startOf("day").toJSDate(),
        to: now.endOf("day").toJSDate(),
      };
    case "yesterday":
      return {
        from: now.minus({ days: 1 }).startOf("day").toJSDate(),
        to: now.minus({ days: 1 }).endOf("day").toJSDate(),
      };
    case "last7Days":
      return {
        from: now.minus({ days: 7 }).startOf("day").toJSDate(),
        to: now.endOf("day").toJSDate(),
      };
    case "last30Days":
      return {
        from: now.minus({ days: 30 }).startOf("day").toJSDate(),
        to: now.endOf("day").toJSDate(),
      };
    case "thisMonth":
      return {
        from: now.startOf("month").toJSDate(),
        to: now.endOf("month").toJSDate(),
      };
    case "lastMonth":
      return {
        from: now.minus({ months: 1 }).startOf("month").toJSDate(),
        to: now.minus({ months: 1 }).endOf("month").toJSDate(),
      };

    default:
      return {
        from: now.startOf("day").toJSDate(),
        to: now.endOf("day").toJSDate(),
      };
  }
}
