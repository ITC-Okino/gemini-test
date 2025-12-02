"use client";

import type { FieldCheckboxProperty, FormMode } from "@/core/types/fields";
import { get } from "es-toolkit/compat";
import { useFormContext } from "react-hook-form";

import { Checkbox } from "@/core/components/ui/checkbox";
import FormField from "../form-field";

type Props = {
  name: string;
  property: FieldCheckboxProperty;
  mode: FormMode;
};

/**
 * [概要]
 * チェックボックス
 *
 */
export default function FormCheckBox({ name, property, mode }: Props) {
  const {
    setValue,
    getValues,
    formState: { errors },
  } = useFormContext();

  // エラー
  const error = errors && get(errors, name);

  return mode === "display" ? (
    <FormField mode={mode} name={name} property={property}>
      <div>
        {property.displayFn
          ? property.displayFn(getValues(name))
          : getValues(name).toString()}
      </div>
    </FormField>
  ) : (
    <FormField
      error={error?.message?.toString()}
      mode={mode}
      name={name}
      property={property}
    >
      <div
        className={`flex gap-2 p-2 ${property.hideLeftSpacing ? "!pl-0" : ""}`}
      >
        <Checkbox
          className="mt-1"
          defaultChecked={getValues(name)}
          id={name}
          name={name}
          onCheckedChange={(checked) => {
            if (checked !== "indeterminate") {
              setValue(name, checked);
              if (property.store) {
                property.store.set(checked);
              }
            }
          }}
        />
        <label
          className="font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
          htmlFor={name}
        >
          {property.checkboxLabel ?? property.label}
        </label>
      </div>
    </FormField>
  );
}
