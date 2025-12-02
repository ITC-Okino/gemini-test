"use client";

import type { FieldCheckboxListProperty, FormMode } from "@/core/types/fields";
import { useFormContext } from "react-hook-form";

import { cn } from "@/core/lib/utils";
import FormField from "../form-field";
import FormCheckBox from "./form-checkbox";

type Props = {
  name: string;
  mode: FormMode;
  property: FieldCheckboxListProperty;
};

/**
 * [概要]
 * チェックボックスのリスト
 */
export default function FormCheckBoxList(props: Props) {
  const { watch } = useFormContext();

  // チェックボックスのオブジェクト
  const value = watch(props.name);

  return (
    <FormField mode={props.mode} name={props.name} property={props.property}>
      {props.mode === "display" ? (
        // 表示用メソッドを実行する
        <div>{props.property.displayFn(value)}</div>
      ) : (
        <div
          className={cn(
            "grid w-full items-center gap-0 pr-2 md:grid-cols-2",
            !props.property.hideLeftBorder && "border-l pl-4",
          )}
        >
          {props.property.items.map((item) => {
            const formName = `${props.name}.${item.id}`;
            const itemLabel = item.name;

            return (
              <FormCheckBox
                key={formName}
                mode={"edit"}
                name={formName}
                property={{
                  label: "", // ラベルなし
                  type: "checkbox",
                  required: false,
                  checkboxLabel: itemLabel,
                  hideLeftSpacing: props.property.hideLeftBorder,
                }}
              />
            );
          })}
        </div>
      )}
    </FormField>
  );
}
