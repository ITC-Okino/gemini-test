"use client";

import { CalendarIcon } from "lucide-react";
import * as React from "react";
import type { DateRange } from "react-day-picker";

import { Button } from "@/core/components/ui/button";
import { Calendar } from "@/core/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/core/components/ui/popover";
import { DateTime, dateFormat } from "@/core/lib/date";
import { cn } from "@/core/lib/utils";

type Props = {
  className?: string;
  // 期間の開始日
  from?: Date;
  // 期間の終了日
  to?: Date;
  // 無効化
  disabled?: boolean;
  // 選択ハンドラ
  onSelect: (date: DateRange) => void;
  // 範囲指定できる最大月数
  maxMonths?: number;
};

/**
 * 日付の範囲指定を行うコンポーネント
 *
 * Date Range Picker
 * https://ui.shadcn.com/docs/components/date-picker
 *
 * @param props
 * @returns
 */
export function DatePickerWithRange(props: Props) {
  // コンポーネントで表示する日付を保持する
  const [date, setDate] = React.useState<DateRange | undefined>({
    from: props.from,
    to: props.to,
  });

  // ピッカーの開閉状態を保持する
  const [open, setOpen] = React.useState<boolean>(false);

  // ページで日付を選択したときに、再度レンダリングさせる
  React.useEffect(() => {
    setDate({ from: props.from, to: props.to });
  }, [props.from, props.to]);

  return (
    <div className={cn("grid gap-2", props.className)}>
      <Popover
        open={open}
        onOpenChange={(open) => {
          // ピッカーが閉じたときに、日付が選択されている場合のみ、クエリを実行する
          if (!open && date) {
            props.onSelect(date);
          }
          setOpen(open);
        }}
      >
        <PopoverTrigger asChild>
          <Button
            className={cn(
              "w-[320px] justify-start text-left font-normal",
              !date && "text-muted-foreground",
            )}
            id="date"
            disabled={props.disabled}
            variant={"outline"}
          >
            <CalendarIcon className="mr-2 size-4" />
            {date?.from ? (
              date.to ? (
                <>
                  {dateFormat(date.from, "yyyy年M月d日")} -{" "}
                  {dateFormat(date.to, "yyyy年M月d日")}
                </>
              ) : (
                dateFormat(date.from, "yyyy年M月d日")
              )
            ) : (
              <span>日付の期間を選択</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-auto p-0">
          <Calendar
            initialFocus
            defaultMonth={date?.from}
            mode="range"
            numberOfMonths={2}
            selected={date}
            onSelect={(value) => {
              if (value?.from && props.maxMonths) {
                // 選択された日付の範囲が、範囲指定できる最大月数を超えている場合は、選択を無効化する
                // 最大日数が指定されている場合、fromに応じたmatcherを設定する。
                const maxDate = DateTime.fromJSDate(value.from)
                  .plus({ months: props.maxMonths })
                  .toJSDate();

                // toが範囲外の場合は、toを最大値で設定する。
                if (value.to && value.to > maxDate) {
                  setDate({ ...value, to: maxDate });
                  return;
                }
              }
              setDate(value);
            }}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}
