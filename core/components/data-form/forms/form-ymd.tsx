"use client";

import type { FieldYMDProperty, FormMode } from "@/core/types/fields";
import { get } from "es-toolkit/compat";
import { useEffect, useState } from "react";
import { useFormContext } from "react-hook-form";

import FormField from "../form-field";
import FormSelect from "./form-select";
import FormText from "./form-text";

type Props = {
  name: string;
  property: FieldYMDProperty;
  mode: FormMode;
};

/**
 * [概要]
 * 日付入力フォーム
 *
 * [詳細]
 * - 年（1900〜2100）
 * - 月（1〜12）
 * - 日（1〜31）
 *
 * [補足]
 * -
 */
export default function FormYMD({ name, property, mode }: Props) {
  const yearName = `${name}.year`;
  const monthName = `${name}.month`;
  const dayName = `${name}.day`;
  const {
    watch,
    formState: { errors },
  } = useFormContext();
  // 日付の選択肢
  const [days, setDays] = useState<number[]>([]);

  const value = watch(name);

  useEffect(() => {
    // 月の選択に応じて日付の選択肢を変更する
    const lastDayOfTheMonth = new Date(
      value?.year || 2020,
      value?.month || 1,
      0,
    ).getDate();
    const days: number[] = [];
    for (let i = 1; i <= lastDayOfTheMonth; i++) {
      days.push(i);
    }
    setDays(days);
  }, [value?.year, value?.month]);

  const rootError = errors && get(errors, name);
  const childError =
    errors &&
    (get(errors, `${name}.year`) ||
      get(errors, `${name}.month`) ||
      get(errors, `${name}.day`))
      ? "日付を正しく入力してください。"
      : undefined;
  return (
    <FormField
      error={rootError?.message?.toString() || childError}
      htmlFor={yearName}
      mode={mode}
      name={name}
      property={property}
    >
      {mode === "display" ? (
        <div id={name}>
          {value ? `${value.year}年${value.month}月${value.day}日` : ""}
        </div>
      ) : (
        <div className="flex gap-2 align-top">
          {/* 年 */}
          <FormText
            mode={mode}
            name={yearName}
            property={{
              type: "text",
              placeholder: property.placeholders?.year || "1990",
            }}
            suppressError={true}
          />
          {/* 月 */}
          <FormSelect
            mode={mode}
            name={monthName}
            property={{
              type: "select",
              placeholder: property.placeholders?.month || "12月",
              required: true,
              options: Array.from({ length: 12 }, (_, i) => i + 1).map((i) => ({
                id: i.toString(),
                name: `${i.toString()}月`,
              })),
              valueType: "number",
            }}
            suppressError={true}
          />
          {/* 日 */}
          <FormSelect
            mode={mode}
            name={dayName}
            property={{
              type: "select",
              required: true,
              placeholder: property.placeholders?.day || "31日",
              options: days.map((i) => ({
                id: i.toString(),
                name: `${i.toString()}日`,
              })),
              valueType: "number",
            }}
            suppressError={true}
          />
        </div>
      )}
    </FormField>
  );
}
