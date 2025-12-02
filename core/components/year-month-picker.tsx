"use client";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/core/components/ui/select";
import type { YearMonth } from "@/core/types/misc";
import { useMemo } from "react";

type Range =
  | [{ year: number; month: number }, { year: number; month: number }]
  | [{ year: number; month?: undefined }, { year: number; month?: undefined }]
  | [{ month: number; year?: undefined }, { month: number; year?: undefined }];

export type YearMonthPickerProps = {
  className?: string;
  value?: Partial<YearMonth>;
  range: Range;
  unselectedLabel?: string;
  unselectedValue?: string;
  disabled?: boolean;
  order?: "asc" | "desc" | "auto";
  replace?: boolean;
  onChangeYearMonth?: (yearMonth: Partial<YearMonth>) => void;
};

/**
 * [概要]
 * "range" に指定された範囲のセレクトを表示する。
 *
 * [補足]
 * 数値フィールドのスピンがスクロールで動かないようにする
 * - https://zenn.dev/leaner_dev/articles/20230711-input_type_number_mouse_wheel
 */
export default function YearMonthPicker(props: YearMonthPickerProps) {
  const {
    className,
    range,
    value = {},
    disabled,
    unselectedLabel,
    unselectedValue = "default",
    onChangeYearMonth,
  } = props;

  const { year: srcYear = 0, month: srcMonth = 0 } = range[0];
  const { year: dstYear = 0, month: dstMonth = 0 } = range[1];
  const [startYear, startMonth, endYear, endMonth, order] = useMemo(
    () =>
      // startYear > endYear の場合は startYear と endYear を入れ替える
      (srcYear !== dstYear ? srcYear <= dstYear : srcMonth <= dstMonth)
        ? [srcYear, srcMonth, dstYear, dstMonth, props.order || "asc"]
        : [dstYear, dstMonth, srcYear, srcMonth, props.order || "desc"],
    [srcYear, srcMonth, dstYear, dstMonth, props.order],
  );

  /** モード */
  const mode = useMemo(() => {
    if (startYear && startMonth && endYear && endMonth) {
      return "year-month";
    }

    if (startYear && endYear) {
      return "year";
    }

    if (startMonth && endMonth) {
      return "month";
    }

    return undefined;
  }, [startYear, startMonth, endYear, endMonth]);

  /** セレクトの表示用データ */
  const dates: Partial<YearMonth>[] = useMemo(() => {
    // 年と月の場合は年月の配列を返す
    if (mode === "year-month") {
      const result: YearMonth[] = [];

      const startNum = startYear * 12 + (startMonth - 1);
      const endNum = endYear * 12 + (endMonth - 1);
      for (let n = startNum; n <= endNum; n++) {
        const y = Math.floor(n / 12);
        const m = (n % 12) + 1;
        result.push({ year: y, month: m });
      }

      return order === "desc" ? result.reverse() : result;
    }

    // 年のみの場合は年の配列を返す
    if (mode === "year") {
      const result: Partial<YearMonth>[] = [];

      for (let y = startYear; y <= endYear; y++) {
        result.push({ year: y });
      }

      return order === "desc" ? result.reverse() : result;
    }

    // 月のみの場合は月の配列を返す
    if (mode === "month") {
      const monthsSet = new Set<number>();

      const startNum = startYear * 12 + (startMonth - 1);
      const endNum = endYear * 12 + (endMonth - 1);
      for (let n = startNum; n <= endNum; n++) {
        const m = (n % 12) + 1;
        monthsSet.add(m);
      }

      // ユニークな月を 昇順/降順 に並べる
      return Array.from(monthsSet)
        .sort((a, b) => (order === "desc" ? b - a : a - b))
        .map((m) => ({ month: m }));
    }

    return [];
  }, [startYear, startMonth, endYear, endMonth, order, mode]);

  /** セレクトの表示用データ */
  const displayDates = useMemo(
    () =>
      dates
        .map(({ year, month }) => {
          if (mode === "year-month" && year && month) {
            return {
              value: `${year}-${month}`,
              label: `${year}年${month}月`,
            };
          }

          if (mode === "year" && year) {
            return {
              value: `${year}`,
              label: `${year}年`,
            };
          }

          if (mode === "month" && month) {
            return {
              value: `${month}`,
              label: `${month}月`,
            };
          }

          return undefined;
        })
        .filter((v) => v !== undefined),
    [mode, dates],
  );

  /** セレクトの値 */
  const selectorValue = useMemo(() => {
    if (mode === "year-month") {
      return value.year && value.month
        ? `${value.year}-${value.month}`
        : undefined;
    }

    if (mode === "year") {
      return value.year ? `${value.year}` : undefined;
    }

    if (mode === "month") {
      return value.month ? `${value.month}` : undefined;
    }

    return undefined;
  }, [mode, value.year, value.month]);

  /** 値が変更されたときの処理 */
  const onValueChange = (value: string) => {
    if (!onChangeYearMonth) return;

    if (mode === "year-month") {
      const [year, month] = value.split("-");
      onChangeYearMonth({
        year: Number(year) || undefined,
        month: Number(month) || undefined,
      });
      return;
    }

    if (mode === "year") {
      onChangeYearMonth({
        year: Number(value) || undefined,
      });
      return;
    }

    if (mode === "month") {
      onChangeYearMonth({
        month: Number(value) || undefined,
      });
      return;
    }

    onChangeYearMonth({});
  };

  return (
    <Select
      value={selectorValue}
      onValueChange={onValueChange}
      disabled={disabled}
    >
      <SelectTrigger className={className}>
        <SelectValue placeholder={unselectedLabel} />
      </SelectTrigger>

      <SelectContent>
        <SelectGroup>
          {unselectedLabel ? (
            <SelectItem value={unselectedValue}>{unselectedLabel}</SelectItem>
          ) : null}

          {displayDates.map(({ label, value }) => (
            <SelectItem key={label} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
