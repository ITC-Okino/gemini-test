"use client";

import type { FieldProperty, FormMode } from "@/core/types/fields";
import type React from "react";
import { useFormContext } from "react-hook-form";

import { Label } from "@/core/components/ui/label";
import FieldRequired from "./field-required";

type Props = {
  name: string;
  property: FieldProperty;
  error?: string;
  htmlFor?: string; //未指定の場合はnameを利用
  mode: FormMode;
  children: React.ReactNode;
};
/**
 * [概要]
 * 共通のFormのラベル、エラーメッセージ、サブテキスト、必須マークを表示するコンポーネント
 */
export default function FormField(props: Props) {
  const { watch } = useFormContext();
  const value = watch(props.name);

  return (
    <div className="grid w-full gap-2" data-testid={props.name}>
      {props.property.label && (
        <div className="flex h-8 items-center gap-2">
          {/* 必須 */}
          {props.mode !== "display" && (
            <FieldRequired
              name={props.name}
              required={props.property.required === true} // requiredが"showAlways"の場合は必須マークを表示しないので、=== trueが必要。
            />
          )}
          {/* ラベル */}
          <Label className="flex-1" htmlFor={props.htmlFor || props.name}>
            {props.property.label}
          </Label>
        </div>
      )}
      <div className="flex items-center gap-2 break-all">
        {props.mode !== "display" && props.property.prefix && (
          <span className="whitespace-nowrap">{props.property.prefix}</span>
        )}
        {props.children}
        {props.mode !== "display" && props.property.postFix && (
          <span className="whitespace-nowrap">{props.property.postFix}</span>
        )}
      </div>
      {props.error && props.error.length > 0 && (
        <div
          className="break-all px-1 text-caption text-destructive"
          data-testid={`${props.name}-error`}
        >
          {props.error}
        </div>
      )}
      {props.property.subText &&
        // displayタイプでsubTextがあれば表示する。
        (props.mode !== "display" || props.property.type === "display") && (
          <div
            className="break-all text-caption text-muted-foreground"
            data-testid={`${props.name}-subtitle`}
          >
            {props.property.subText}
          </div>
        )}
      {/* 動的サブテキストの表示 */}
      {props.property.subTextDynamic && (
        <p
          className="text-caption text-muted-foreground"
          data-testid={`${props.name}-subtitle-dynamic`}
        >
          {props.property.subTextDynamic(value)}
        </p>
      )}
    </div>
  );
}
