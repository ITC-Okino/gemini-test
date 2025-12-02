"use client";

import type { FieldRichTextProperty, FormMode } from "@/core/types/fields";
import { get } from "es-toolkit/compat";
import { Pencil, Type } from "lucide-react";
import React from "react";
import { useFormContext } from "react-hook-form";

import Editor from "@/core/components/editor/editor";
import Viewer from "@/core/components/editor/viewer";
import { Button } from "@/core/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/core/components/ui/drawer";
import { ScrollArea } from "@/core/components/ui/scroll-area";
import FormField from "../form-field";

type Props = {
  name: string;
  property: FieldRichTextProperty;
  mode: FormMode;
};

export default function FormRichText({ name, property, mode }: Props) {
  const {
    getValues,
    setValue,
    formState: { errors },
  } = useFormContext();
  const contentName = `${name}.content`;
  const headingName = `${name}.heading`;
  const content = getValues(contentName);
  const heading = getValues(headingName);
  // Editorの内容を一時保存する
  const [tempValue, setTempValue] = React.useState<{
    content: string | null;
    heading: string | null;
  }>({
    content,
    heading: null,
  });
  const contentError = errors && get(errors, contentName);

  const [open, setOpen] = React.useState(false);
  const readOnly = property.readOnly ?? false;
  const [isEditing, setIsEditing] = React.useState(!content && !readOnly);
  const [updateKey, setUpdateKey] = React.useState(0);

  return (
    <FormField
      error={contentError?.message?.toString()}
      mode={mode}
      name={name}
      property={property}
    >
      <div className="grid-col grid gap-3">
        <Drawer
          open={open}
          onOpenChange={(isOpen) => {
            setOpen(isOpen);
            if (!isOpen) {
              setIsEditing(false);
            }
          }}
        >
          <DrawerTrigger asChild>
            <Button className="w-fit" size="sm" variant={"outline"}>
              {property.buttonIcon || <Type className="mr-2 size-5" />}

              {property.buttonLabel ?? "本文を編集"}
            </Button>
          </DrawerTrigger>
          <DrawerContent>
            <div className="mx-auto size-full max-w-2xl">
              {isEditing ? (
                <>
                  <DrawerHeader>
                    <DrawerTitle>
                      {property.buttonLabel ?? "本文を編集"}
                    </DrawerTitle>
                  </DrawerHeader>
                  <ScrollArea className="m-2 h-[70vh] rounded-sm border">
                    <Editor
                      content={content}
                      editable={true}
                      placeholder={property.placeholder}
                      // テキスト内容を一時保存する
                      onChange={(content, text) => {
                        setTempValue({
                          content,
                          heading: text,
                        });
                      }}
                    />
                  </ScrollArea>
                  <DrawerFooter className="flex flex-row justify-end gap-2">
                    <Button
                      variant="outline"
                      onClick={() => {
                        // 初期値に戻す
                        setTempValue({
                          content: content,
                          heading: heading,
                        });
                        setIsEditing(false);
                      }}
                    >
                      キャンセル
                    </Button>
                    <Button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setValue(contentName, tempValue.content);
                        setValue(headingName, tempValue.heading);
                        if (mode === "display") {
                          property.onEdit(tempValue.content, tempValue.heading);
                        }
                        setUpdateKey(updateKey + 1);
                        setIsEditing(false);
                      }}
                    >
                      保存
                    </Button>
                  </DrawerFooter>
                </>
              ) : (
                <>
                  <DrawerHeader className="flex items-center justify-between pb-4">
                    <DrawerTitle>本文プレビュー</DrawerTitle>
                  </DrawerHeader>
                  <ScrollArea className="m-2 h-[70vh] rounded-sm border">
                    <Viewer content={tempValue.content ?? ""} key={updateKey} />
                  </ScrollArea>
                  <DrawerFooter className="flex flex-row justify-end">
                    <DrawerClose asChild>
                      <Button size="sm" variant="outline">
                        閉じる
                      </Button>
                    </DrawerClose>
                    {!readOnly && (
                      <Button size="sm" onClick={() => setIsEditing(true)}>
                        <Pencil className="mr-2 size-4" />
                        編集
                      </Button>
                    )}
                  </DrawerFooter>
                </>
              )}
            </div>
          </DrawerContent>
        </Drawer>
      </div>
    </FormField>
  );
}
