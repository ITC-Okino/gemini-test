"use client";

import type { FieldSelectProperty, FormMode } from "@/core/types/fields";
import { SelectSeparator } from "@radix-ui/react-select";
import { get } from "es-toolkit/compat";
import { useFormContext } from "react-hook-form";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/core/components/ui/select";
import FormField from "../form-field";

type Props = {
  name: string;
  property: FieldSelectProperty;
  mode: FormMode;
  suppressError?: boolean; // エラー表示を抑制する場合はtrue。上位階層でまとめてエラー表示する場合。
};

/**
 * [概要]
 * 汎用シングル選択フォーム
 */
export default function FormSelect({
  name,
  property,
  mode,
  suppressError,
}: Props) {
  const {
    getValues,
    setValue,
    trigger,
    formState: { errors },
  } = useFormContext();
  const value = getValues(name);

  // 選択値としては、文字列型、数値型、オブジェクト型の3種類を想定
  // Object型は、Departmentなど外部テーブルを参照している場合。
  const convertedValue =
    property.valueType === "string"
      ? value
      : property.valueType === "number"
        ? value?.toString()
        : value?.[property.valueType.key]; // object型

  const error = suppressError ? undefined : errors && get(errors, name);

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
        <Select
          data-testid={name}
          name={name}
          value={convertedValue || undefined}
          onValueChange={(value) => {
            // 未選択なら値をクリアする。
            if (value === "") {
              setValue(name, undefined);
              property.store?.set(undefined);
              trigger(name);
              return;
            }
            setValue(name, { id: value });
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
            trigger(name);
          }}
        >
          <SelectTrigger className="" id={name}>
            <SelectValue placeholder={property.placeholder} />
          </SelectTrigger>
          <SelectContent>
            {!property.required && !property.hideEmptyOption && (
              <>
                <SelectItem key={"no-value"} value={""}>
                  未選択
                </SelectItem>
                <SelectSeparator />
              </>
            )}
            {property.options?.map((each) => (
              <SelectItem key={each.id} value={each.id}>
                {each.node || each.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </FormField>
  );
}
