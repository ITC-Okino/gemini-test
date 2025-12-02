"use client";

import type { FieldSimpleArrayProperty, FormMode } from "@/core/types/fields";
import { get } from "es-toolkit/compat";
import { Plus, Trash2 } from "lucide-react";
import { useFieldArray, useFormContext } from "react-hook-form";

import { Button } from "@/core/components/ui/button";
import type { ArrayOperationSchemaType } from "@/core/lib/valibot/schemas/operation";
import FormField from "../form-field";
import FormText from "./form-text";

type Props = {
  name: string;
  property: FieldSimpleArrayProperty;
  mode: FormMode;
};

// FormArrayを利用するオブジェクトは、最低限以下のフィールドが必要
type ArrayRecordType = {
  id?: string;
  value?: string;
  arrayOperation?: ArrayOperationSchemaType;
};
/**
 * [概要]
 * シンプルなテキストレコード追加、編集、削除フォーム
 */
export default function FormSimpleArray(props: Props) {
  const { name, property, mode } = props;

  const {
    control,
    formState: { errors },
  } = useFormContext<{
    [x: string]: ArrayRecordType[];
  }>();

  const { fields, append, remove } = useFieldArray({
    control, // control props comes from useForm (optional: if you are using FormContext)
    name: props.name, // unique name for your Field Array
  });

  const error = get(errors, name);

  const errorMessage =
    error && Array.isArray(error)
      ? error
          .filter(
            // 配列のうちバリデーションエラーになっていない要素はundefinedが入っている
            // ので、messageにアクセスさせないようにフィルタしておく
            (each) => each !== undefined,
          )
          .map((each) => each.message.toString())
          .join(", ")
      : undefined;

  return (
    <FormField error={errorMessage} mode={mode} name={name} property={property}>
      <div className="grid-col grid w-full gap-2">
        {/* 既存データの表示 */}
        <div className="grid-col grid gap-2">
          {fields.map((_field, index) => {
            return (
              <div className="flex w-full gap-2" key={index}>
                <FormText
                  key={index}
                  mode={props.mode}
                  name={`${props.name}.${index}`}
                  property={props.property.item}
                />
                {/* 削除ボタン。1行目は削除できない */}
                {index > 0 && (mode === "edit" || mode === "create") && (
                  <Button
                    className="mt-1"
                    size="icon"
                    variant="outline"
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      remove(index);
                    }}
                  >
                    <Trash2 className="size-5" />
                  </Button>
                )}
              </div>
            );
          })}
        </div>
        {mode !== "display" && (
          <Button
            className="w-fit"
            variant="outline"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              append({ arrayOperation: "append" });
            }}
          >
            <Plus className="mr-2 size-5" />
            {props.property.addItemLabel ?? "追加"}
          </Button>
        )}
      </div>
    </FormField>
  );
}
