"use client";

import type { FieldRadioProperty, FormMode } from "@/core/types/fields";
import { Label } from "@radix-ui/react-label";
import { get } from "es-toolkit/compat";
import React from "react";
import { useFormContext } from "react-hook-form";

import { RadioGroup, RadioGroupItem } from "@/core/components/ui/radio-group";
import FormField from "../form-field";

type Props = {
  name: string;
  property: FieldRadioProperty;
  mode: FormMode;
};

/**
 * [概要]
 * ラジオ選択フォーム
 */
export default function FormRadio({ name, property, mode }: Props) {
  const {
    setValue,
    getValues,
    formState: { errors },
  } = useFormContext();

  const value = getValues(name);
  // エラー
  const error = errors && get(errors, name);

  // 選択値としては、文字列型、数値型、オブジェクト型の3種類を想定
  // Object型は、Departmentなど外部テーブルを参照している場合。
  // 選択値としては、文字列型、数値型、オブジェクト型の3種類を想定
  // Object型は、Departmentなど外部テーブルを参照している場合。
  const defaultValue =
    property.valueType === "string"
      ? value
      : property.valueType === "number"
        ? value?.toString()
        : value?.[property.valueType.key]; // object型

  return (
    <FormField
      error={error?.message?.toString()}
      mode={mode}
      name={name}
      property={property}
    >
      {mode === "display" ? (
        <div>
          {property.displayFn
            ? property.displayFn(value)
            : property.valueType === "string"
              ? value
              : property.valueType === "number"
                ? value?.toString()
                : value?.[property.valueType.key]}
        </div>
      ) : (
        <RadioGroup
          defaultValue={defaultValue || undefined}
          id={name}
          name={name}
          orientation={
            property.orientation === "horizontal-2col"
              ? "horizontal"
              : property.orientation
          }
          className={
            property.orientation === "horizontal"
              ? "flex flex-row"
              : property.orientation === "horizontal-2col"
                ? "grid grid-cols-1 gap-4 md:grid-cols-2"
                : ""
          }
          onValueChange={(value) => {
            setValue(name, { id: value });
            property.onValueChange?.(value);
            // storeが設定されていればstoreに保持する。
            if (property.valueType === "string") {
              property.store?.set(value);
              setValue(name, value);
            } else if (property.valueType === "number") {
              property.store?.set(value);
              setValue(name, Number.parseInt(value, 10));
            } else {
              property.store?.set({ [property.valueType.key]: value });
              setValue(name, { [property.valueType.key]: value });
            }
          }}
        >
          {property.options.map((each) => (
            <React.Fragment key={each.id}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem id={`${name}-${each.id}`} value={each.id} />
                <Label htmlFor={`${name}-${each.id}`}>{each.name}</Label>
              </div>
              {each.subText && (
                <p className="text-caption text-muted-foreground">
                  {each.subText}
                </p>
              )}
            </React.Fragment>
          ))}
        </RadioGroup>
      )}
    </FormField>
  );
}
