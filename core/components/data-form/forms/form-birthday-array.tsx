"use client";

import type { FieldBirthdayArrayProperty, FormMode } from "@/core/types/fields";
import { get } from "es-toolkit/compat";
import { Plus, Trash2 } from "lucide-react";
import { useEffect } from "react";
import { useFieldArray, useFormContext } from "react-hook-form";

import { Button } from "@/core/components/ui/button";
import FormField from "../form-field";
import FormRadio from "./form-radio";
import FormYMD from "./form-ymd";

type Props = {
  name: string;
  property: FieldBirthdayArrayProperty;
  mode: FormMode;
};

type BirthdayArrayRecordType = {
  id?: string;
  dateOfBirth?: {
    year: string;
    month: number | null;
    day: number | null;
  };
  gender?: string | null;
};

/**
 * [概要]
 * 生年月日と性別を登録するフォーム
 */
export default function FormBirthdayArray(props: Props) {
  const { name, property, mode } = props;

  const {
    control,
    setValue,
    getValues,
    formState: { errors },
  } = useFormContext<{
    [x: string]: BirthdayArrayRecordType[];
  }>();

  const { append, remove } = useFieldArray({
    control,
    name: props.name,
  });

  // デフォルト値
  const defaultValue = {
    id: "",
    dateOfBirth: {
      year: "",
      month: null,
      day: null,
    },
    gender: null,
  };

  // 入力フォームの値を取得
  const value = getValues(name) ?? [];

  // デフォルト値の設定
  useEffect(() => {
    const value = getValues(name) ?? [];
    // 入力フォームの値が空の場合はデフォルト値を設定
    if (mode !== "display" && value.length === 0) {
      setValue(name, [defaultValue]);
    }

    // 子供の情報が空の場合は削除
    if (mode === "display") {
      value.forEach((child, index) => {
        if (child.dateOfBirth?.year === "" && child.gender === null) {
          remove(index);
        }
      });
    }
  }, [mode, name, getValues, setValue, remove]);

  const error = get(errors, name);

  // 未選択かどうかの判別（キャンセル時未選択にできるよう保持）
  const isDefaultValue =
    !value ||
    value.length === 0 ||
    value.every((v) => v.dateOfBirth?.year === "" && v.gender === null);

  return (
    <>
      <FormField
        error={error?.message?.toString()}
        mode={mode}
        name={name}
        property={property}
      >
        <div className="flex w-full flex-col gap-6">
          {property.description && props.mode !== "display" && (
            <div>{property.description}</div>
          )}
          {props.mode === "display" ? (
            isDefaultValue ? (
              <p>未選択</p>
            ) : (
              <div className="space-y-3">
                {value.map((childValue, index) => {
                  return (
                    <div
                      key={childValue.id || `birthday-${index}`}
                      className="space-y-1"
                    >
                      {childValue.dateOfBirth?.year !== "" ? (
                        <p className="flex items-center gap-2.5 py-1">
                          <span>生年月日：</span>
                          {`${childValue.dateOfBirth?.year}年${childValue.dateOfBirth?.month}月${childValue.dateOfBirth?.day}日`}
                        </p>
                      ) : (
                        <p>未選択</p>
                      )}
                      {childValue.gender !== null ? (
                        <p className="flex items-center gap-2.5 py-1">
                          <span> 性別：</span>
                          {property.item.gender.displayFn
                            ? ` ${property.item.gender.displayFn(childValue.gender)}`
                            : childValue.gender?.toString()}
                        </p>
                      ) : (
                        <p className="flex items-center gap-2.5 py-1">
                          <span> 性別：</span>
                          未選択
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )
          ) : (
            <div className="grid w-full gap-4">
              {value.map((_field, index) => {
                return (
                  <div
                    key={`birthday-form-${index}`}
                    className="rounded-lg border border-border p-4"
                  >
                    <div className="space-y-4">
                      {/* 子どもの情報ラベル */}
                      <div className="font-semibold font-sm text-base">
                        子どもの情報{index + 1}
                      </div>

                      {/* 生年月日 */}
                      <FormYMD
                        mode={mode}
                        name={`${name}.${index}.dateOfBirth`}
                        property={{
                          type: "ymd",
                          required: props.property.item.dateOfBirth.required,
                          label: props.property.item.dateOfBirth.label,
                          placeholders:
                            props.property.item.dateOfBirth.placeholders,
                        }}
                      />

                      {/* 性別 */}
                      <FormRadio
                        mode={mode}
                        name={`${name}.${index}.gender`}
                        property={{
                          type: "radio",
                          label: props.property.item.gender.label,
                          required: props.property.item.gender.required,
                          options: props.property.item.gender.options,
                          valueType: props.property.item.gender.valueType,
                          orientation: "vertical",
                        }}
                      />

                      {/* 削除ボタン */}
                      {(mode === "edit" || mode === "create") && (
                        <div className="flex justify-end">
                          <Button
                            variant="ghost"
                            className="text-primary hover:text-primary/90"
                            onClick={(e) => {
                              e.stopPropagation();
                              e.preventDefault();
                              remove(index);
                            }}
                          >
                            <Trash2 className="mr-2 size-4" />
                            削除
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* 追加ボタン */}
              {mode !== "display" && (
                <Button
                  className="font-bold text-accent-foreground"
                  variant="outline"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    append(defaultValue);
                  }}
                >
                  <Plus className="mr-2 size-4" />
                  {property.addItemLabel}
                </Button>
              )}
            </div>
          )}
        </div>
      </FormField>
    </>
  );
}
