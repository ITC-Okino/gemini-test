"use client";

import type { FieldComboboxProperty, FormMode } from "@/core/types/fields";
import { get } from "es-toolkit/compat";
import { useEffect } from "react";
import { useFormContext } from "react-hook-form";

import FormField from "../form-field";

type Props = {
  name: string;
  property: FieldComboboxProperty;
  mode: FormMode;
};

/**
 * [概要]
 * 汎用コンボボックスフォーム
 * 対象のオブジェクトはid, nameのフィールドを持っている必要がある。
 */
export default function FormCombobox({ name, property, mode }: Props) {
  const {
    watch,
    setValue,
    trigger,
    formState: { errors },
  } = useFormContext();
  const value = watch(name);

  // 選択値としては、文字列型、数値型、オブジェクト型の3種類を想定
  // Object型は、Departmentなど外部テーブルを参照している場合。
  const defaultValue = value?.id;
  const defaultName = value?.name;

  const error = errors && get(errors, name);
  const ComboboxComponent = property.combobox;

  // unmount時にstoreをクリアする
  // 次の表示時に値が持ち越されてしまうのを回避
  useEffect(() => {
    return () => {
      if (property.store) {
        property.store.set(undefined);
      }
    };
  }, [property.store]);

  return (
    <FormField
      error={error?.message?.toString()}
      mode={mode}
      name={name}
      property={property}
    >
      {mode === "display" ? (
        <div id={name}>
          {property.displayFn ? property.displayFn(value) : defaultName}
        </div>
      ) : (
        <ComboboxComponent
          defaultName={defaultName}
          name={name}
          options={property.options}
          value={defaultValue}
          onChangeValue={(changed) => {
            if (changed) {
              setValue(name, {
                id: changed,
              });
              // storeが設定されていたらIDをセットする
              if (property.store) {
                property.store.set(changed);
              }
              // 再度バリデーションを走らせる
              trigger(name);
            } else {
              setValue(name, undefined);
            }
          }}
        />
      )}
    </FormField>
  );
}
