"use client";

import type { FieldTextProperty, FormMode } from "@/core/types/fields";
import { get } from "es-toolkit/compat";
import { useFormContext } from "react-hook-form";

import { Input } from "@/core/components/ui/input";
import FormField from "../form-field";

type Props = {
  name: string;
  property: FieldTextProperty;
  mode: FormMode;
  suppressError?: boolean; // エラー表示を抑制する場合はtrue。上位階層でまとめてエラー表示する場合。
};

/**
 * [概要]
 * テキスト入力フォーム
 *
 * [補足]
 * 数値フィールドのスピンがスクロールで動かないようにする
 * https://zenn.dev/leaner_dev/articles/20230711-input_type_number_mouse_wheel
 */
export default function FormText({
  name,
  property,
  mode,
  suppressError,
}: Props) {
  const {
    getValues,
    register,
    formState: { errors },
  } = useFormContext();

  const value = getValues(name);
  // エラー表示対象外
  const error = suppressError ? undefined : errors && get(errors, name);

  return (
    <FormField
      error={error?.message?.toString()}
      mode={mode}
      name={name}
      property={property}
    >
      {mode === "display" ? (
        <div>{property.displayFn ? property.displayFn(value) : value}</div>
      ) : (
        <Input
          autoCapitalize="none"
          autoComplete={property.type === "email" ? "email" : "off"}
          autoCorrect="off"
          id={name}
          max={property.max}
          min={property.min}
          pattern={property.pattern}
          placeholder={property.placeholder}
          step={property.step}
          type={property.type}
          {...register(name, {
            setValueAs: (v) => {
              let value = v;
              if (v === undefined || v === null) {
                value = null;
              } else if (property.type === "number") {
                if (v === "") {
                  // 空文字の場合はnullにする
                  value = null;
                } else {
                  value = Number(v);
                }
              } else if (property.converter && typeof v === "string") {
                // 半角、全角変換などの変換処理
                value = property.converter(v);
              }
              if (property.store) {
                property.store.set(value);
              }
              return value;
            },
          })}
          onWheel={
            // 数値フィールドのとき、ホイールで値が変わってしまうのを防ぐ
            (e) =>
              property.type === "number" ? e.currentTarget.blur() : undefined
          }
        />
      )}
    </FormField>
  );
}
