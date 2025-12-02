"use client";

import { cn } from "@/core/lib/utils";
import { Label } from "../ui/label";
import FieldRequired from "./field-required";

/**
 * [概要]
 *
 *
 * [詳細]
 * -
 *
 * [補足]
 * -
 */
export default function DisplayWithLabel(props: {
  name: string;
  label?: string;
  required?: boolean;
  prefix?: React.ReactNode;
  children: React.ReactNode;
  error?: string;
  subText?: string;
  action?: React.ReactNode;
  size?: "sm" | "md" | "lg"; // ラベルのサイズ
}) {
  return (
    <div className="grid w-full gap-2" data-testid={props.name}>
      {props.label && (
        <div className="flex items-center justify-between">
          <div className="flex h-8 items-center gap-2">
            {/* 必須 */}
            {<FieldRequired name={props.name} required={props.required} />}
            {/* ラベル */}
            <Label className="flex-1" size={props.size}>
              {props.label}
            </Label>
          </div>
          {/* 追加のアクション */}
          {props.action}
        </div>
      )}
      <div
        className={cn(
          "flex items-center gap-2 whitespace-pre-wrap break-all",
          props.size === "sm" && "text-sm",
        )}
      >
        {props.prefix && <span>{props.prefix}</span>}
        {props.children}
      </div>
      {props.error && (
        <p
          className="px-1 text-caption text-destructive"
          data-testid={`${props.name}-error`}
        >
          {props.error}
        </p>
      )}
      {props.subText && (
        <p
          className="text-caption text-muted-foreground"
          data-testid={`${props.name}-subtitle`}
        >
          {props.subText}
        </p>
      )}
    </div>
  );
}
