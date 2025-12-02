"use client";

import type {
  FieldInputWithOptionProperty,
  FormMode,
} from "@/core/types/fields";
import { get } from "es-toolkit/compat";
import { useFormContext } from "react-hook-form";

import FormField from "../form-field";
import FormSelect from "./form-select";
import FormText from "./form-text";

type Props = {
  name: string;
  property: FieldInputWithOptionProperty;
  mode: FormMode;
};

/**
 * [概要]
 * テキスト入力と選択オプションを１行に表示するフォーム
 *
 * [補足]
 * -
 */
export default function FormInputWithOptions({ name, property, mode }: Props) {
  const textName = `${name}.text`;
  const optionName = `${name}.selected`;
  const {
    watch,
    formState: { errors },
  } = useFormContext();

  const value = watch(name);

  const rootError = errors && get(errors, name);
  return (
    <FormField
      error={rootError?.message?.toString()}
      htmlFor={textName}
      mode={mode}
      name={name}
      property={property}
    >
      {mode === "display" ? (
        <div id={name}>{value ? property.displayFn(value) : ""}</div>
      ) : (
        <div className="flex w-full items-center gap-2">
          {/* テキスト入力 */}
          <div className="flex-1">
            <FormText mode={mode} name={textName} property={property.input} />
          </div>
          {/* 月 */}
          <div className="w-28">
            <FormSelect
              mode={mode}
              name={optionName}
              property={{
                type: "select",
                required: true,
                options: property.options,
                valueType: "string",
              }}
              suppressError={true}
            />
          </div>
        </div>
      )}
    </FormField>
  );
}
