"use client";

import type { FieldArrayProperty, FormMode } from "@/core/types/fields";
import { get } from "es-toolkit/compat";
import React from "react";
import { useFormContext } from "react-hook-form";

import { Button } from "@/core/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/core/components/ui/popover";
import type { ArrayOperationSchemaType } from "@/core/lib/valibot/schemas/operation";
import FormField from "../form-field";

type Props = {
  name: string;
  property: FieldArrayProperty;
  mode: FormMode;
};

// FormArrayを利用するオブジェクトは、最低限以下のフィールドが必要
type ArrayRecordType = {
  id?: string;
  name?: string;
  arrayOperation?: ArrayOperationSchemaType;
};
/**
 * [概要]
 * レコード追加、編集、削除フォーム
 */
export default function FormArray(props: Props) {
  const { name, property, mode } = props;
  // ポップオーバーのOpen, Close制御
  const [openAppend, setOpenAppend] = React.useState(false);
  const [openUpdateId, setOpenUpdateId] = React.useState<string | undefined>(); //更新はid

  const {
    watch,
    setValue,
    getValues,
    formState: { errors, defaultValues },
  } = useFormContext<{
    [x: string]: ArrayRecordType[];
  }>();

  const records = watch(name) || [];
  const error = get(errors, name);

  function append(item: ArrayRecordType) {
    setValue(name, [...records, item]);
  }

  function update(item: ArrayRecordType) {
    const records = getValues(name) || [];
    const found = Boolean(
      defaultValues?.[name]?.find((each) => each?.id && each.id === item.id),
    );
    // 既存のデータの更新であれば、更新をセットする。
    // それ以外のデータの場合は追加として送信する必要がある。
    const itemChanged: ArrayRecordType = found
      ? item
      : {
          ...item,
          arrayOperation: "append",
        };
    const changed = records.map((each) =>
      each.id === itemChanged.id ? itemChanged : each,
    );
    setValue(name, changed);
  }

  function remove(item: ArrayRecordType) {
    const found = Boolean(
      defaultValues?.[name]?.find((each) => each?.id && each.id === item.id),
    );
    // 既存のデータの削除であれば、削除データをセットする。
    if (found) {
      const changed = records.map((each) =>
        each.id === item.id ? item : each,
      );
      setValue(name, changed);
    } else {
      // まだDB保存していないデータの削除であれば、単純に除外
      const removed = records.filter((each) => each.id !== item.id);
      setValue(name, removed);
    }
  }
  const PopoverForm = property.popover;
  const errorMessage =
    error && Array.isArray(error)
      ? error.map((each) => each.message.toString()).join(", ")
      : undefined;

  return (
    <FormField error={errorMessage} mode={mode} name={name} property={property}>
      {/* 既存データの表示 */}
      <div className="grid gap-2">
        {records
          .filter((each) => each.arrayOperation !== "remove")
          .map((each) => (
            <div className="flex justify-between gap-2 p-4" key={each.id}>
              {property.displayFn ? property.displayFn(each) : each.name}
              {mode !== "display" && (
                // 編集、削除ボタンの表示
                <div className="flex gap-2">
                  <Popover
                    open={openUpdateId === each.id}
                    onOpenChange={(open) =>
                      setOpenUpdateId(open ? each.id : undefined)
                    }
                  >
                    <PopoverTrigger asChild>
                      <Button size="sm" variant="ghost">
                        編集
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto">
                      <PopoverForm
                        defaultValue={each}
                        name={name}
                        operation="update"
                        onSave={(value) => {
                          update(value);
                          setOpenUpdateId(undefined);
                        }}
                      />
                    </PopoverContent>
                  </Popover>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={(e) => {
                      e.preventDefault();
                      remove({ ...each, arrayOperation: "remove" });
                    }}
                  >
                    削除
                  </Button>
                </div>
              )}
            </div>
          ))}
      </div>
      {mode !== "display" && (
        <div>
          <Popover open={openAppend} onOpenChange={setOpenAppend}>
            <PopoverTrigger asChild>
              <Button>追加</Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto">
              <PopoverForm
                name={name}
                operation="append"
                onSave={(item) => {
                  append(item);
                  setOpenAppend(false);
                }}
              />
            </PopoverContent>
          </Popover>
        </div>
      )}
    </FormField>
  );
}
