"use client";

import { getCalendar } from "@/app/(user)/(clean)/clean/_utils/get-calendar";
import type { CleanType } from "@/app/_config/clean-calendar/types";
import { Calendar } from "@/core/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/core/components/ui/popover";
import { DateTime } from "@/core/lib/date";
import { cn } from "@/core/lib/utils/utils";
import { ja } from "date-fns/locale";
import { useState } from "react";
import type { DayProps } from "react-day-picker";
import { getDailyCleanCollection } from "../_utils/get-daily-clean";

export type MonthlyCalendarProps = {
  districtId: string;
};

export type CleanTagProps = {
  cleanType: CleanType;
};

export type CalendarDayProps = {
  date: DateTime;
  districtId: string;
  displayMonth: DateTime;
};

/**
 * ゴミ種別を表示するタグコンポーネント
 * ゴミの種類に応じた背景色とテキスト色で表示し、
 * クリックでポップオーバーに詳細情報を表示
 */
function CleanTag({ cleanType }: CleanTagProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <div
          className={cn(
            "cursor-pointer overflow-hidden whitespace-nowrap rounded-md p-0.5 [font-size:10px]",
            "text-center",
          )}
          style={{
            backgroundColor: cleanType.backgroundColor,
            color: cleanType.textColor,
          }}
        >
          {cleanType.shortName}
        </div>
      </PopoverTrigger>
      <PopoverContent
        className="w-auto px-2 py-0.5 text-sm"
        style={{
          backgroundColor: cleanType.backgroundColor,
          color: cleanType.textColor,
        }}
      >
        {cleanType.name}
      </PopoverContent>
    </Popover>
  );
}

/**
 * カレンダーの日付セルコンポーネント
 * その日に収集されるゴミの種別を表示
 */
function CalendarDay({ date, districtId, displayMonth }: CalendarDayProps) {
  const { collections } = getDailyCleanCollection(date, districtId);

  const day = date.weekday;
  const month = date.month;

  const isWeekend = day === 6 || day === 7; // 土曜日と日曜日
  const isOutsideMonth = month !== displayMonth.month;

  return (
    <div className="flex h-[100px] flex-col items-center gap-2.5 p-2">
      <span
        className={cn((isWeekend || isOutsideMonth) && "text-muted-foreground")}
      >
        {date.day}
      </span>
      {collections.length > 0 && (
        <div className="flex w-full flex-col gap-1">
          {collections.map((type) => (
            <CleanTag key={type.id} cleanType={type} />
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * ゴミ収集カレンダーのメインコンポーネント
 * react-day-pickerを使用してカレンダーを表示し、
 * 日本語ローカライズと独自のスタイリングを適用
 */
export function MonthlyCalendar({ districtId }: MonthlyCalendarProps) {
  const calendar = getCalendar(districtId);
  if (!calendar) return null;

  const now = DateTime.now().toJSDate();

  const [month, setMonth] = useState(now);
  const [internalSelectedDate, setInternalSelectedDate] = useState<
    Date | undefined
  >(now);

  return (
    <div className="flex flex-col gap-3 self-stretch rounded-md border border-border bg-background">
      <Calendar
        mode="single"
        locale={ja}
        selected={internalSelectedDate}
        onSelect={setInternalSelectedDate}
        month={month}
        onMonthChange={setMonth}
        showOutsideDays={true}
        classNames={{
          table: "w-full",
          caption_end: "w-full",
          head_cell: cn(
            "w-full flex-grow-1 overflow-hidden font-normal",
            "[&:nth-child(1)]:min-w-6 [&:nth-child(1)]:max-w-6",
            "[&:nth-child(7)]:min-w-6 [&:nth-child(7)]:max-w-6",
          ),
          cell: cn(
            "w-full flex-grow-1 overflow-hidden",
            "[&:nth-child(1)]:min-w-6 [&:nth-child(1)]:max-w-6",
            "[&:nth-child(7)]:min-w-6 [&:nth-child(7)]:max-w-6",
          ),
          day: "w-full",
        }}
        components={{
          Day: (props: DayProps) => (
            <CalendarDay
              date={DateTime.fromJSDate(props.date)}
              districtId={districtId}
              displayMonth={DateTime.fromJSDate(month)}
            />
          ),
        }}
      />
    </div>
  );
}
