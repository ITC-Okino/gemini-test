"use client";

import type { FieldTextareaProperty, FormMode } from "@/core/types/fields";
import { get } from "es-toolkit/compat";
import { useFormContext } from "react-hook-form";

import { Textarea } from "@/core/components/ui/textarea";
import FormField from "../form-field";

type Props = {
  name: string;
  property: FieldTextareaProperty;
  mode: FormMode;
};
/**
 * [概要]
 * 詳細入力フォーム
 */
export default function FormTextarea({ name, property, mode }: Props) {
  const {
    getValues,
    register,
    formState: { errors },
  } = useFormContext();

  const value = getValues(name);
  const error = errors && get(errors, name);

  return (
    <FormField
      error={error?.message?.toString()}
      mode={mode}
      name={name}
      property={property}
    >
      {mode === "display" ? (
        <div className="whitespace-pre-wrap">
          {property.displayFn ? property.displayFn(value) : value?.toString()}
        </div>
      ) : (
        <Textarea placeholder={property.placeholder} {...register(name)} />
      )}
    </FormField>
  );
}
