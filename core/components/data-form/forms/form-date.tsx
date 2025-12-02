"use client";

import type { FieldDateProperty, FormMode } from "@/core/types/fields";
import { get } from "es-toolkit/compat";
import { CalendarIcon } from "lucide-react";
import { useFormContext } from "react-hook-form";

import { Button } from "@/core/components/ui/button";
import { Calendar } from "@/core/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/core/components/ui/popover";
import { dateFormat } from "@/core/lib/date";
import { cn } from "@/core/lib/utils";
import FormField from "../form-field";

type Props = {
  name: string;
  property: FieldDateProperty;
  mode: FormMode;
};

/**
 * [概要]
 * 日付入力フォーム
 */
export default function FormDate({ name, property, mode }: Props) {
  const {
    setValue,
    watch,
    formState: { errors },
  } = useFormContext();

  const error = errors && get(errors, name);
  const date = watch(name) as Date | undefined;

  return (
    <FormField
      error={error?.message?.toString()}
      mode={mode}
      name={name}
      property={property}
    >
      {mode === "display" ? (
        <div id={name}>{date ? dateFormat(date, "yyyy年M月d日") : ""}</div>
      ) : (
        <Popover>
          <PopoverTrigger asChild>
            <Button
              className={cn(
                "w-[280px] justify-start text-left font-normal",
                !date && "text-muted-foreground",
              )}
              variant={"outline"}
            >
              <CalendarIcon className="mr-2 size-4" />
              {date ? (
                dateFormat(date, "yyyy年M月d日")
              ) : (
                <span>日付を選択</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-auto p-0">
            <Calendar
              initialFocus
              className="rounded-md border"
              mode="single"
              defaultMonth={date}
              selected={date}
              onSelect={(day) => setValue(name, day)}
            />
          </PopoverContent>
        </Popover>
      )}
    </FormField>
  );
}
