"use client";

import type { FieldProperty } from "@/core/types/fields";
import type React from "react";

import { cn } from "@/core/lib/utils";

type Props = {
  name: string;
  property: FieldProperty;
  children: React.ReactNode;
};

/**
 * [概要]
 * 新規登録時のフォームのラッパー
 */
export default function FormCreate(props: Props) {
  return (
    <div className={cn(props.property.type === "hidden" && "hidden")}>
      {props.children}
    </div>
  );
}
