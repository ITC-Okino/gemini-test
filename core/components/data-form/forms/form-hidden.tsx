"use client";

import type { FieldHiddenProperty, FormMode } from "@/core/types/fields";
import { useFormContext } from "react-hook-form";

type Props = {
  name: string;
  property: FieldHiddenProperty;
  mode: FormMode;
};

/**
 * [概要]
 * 画面に非表示でSubmitするためのInputコンポーネント
 */
export default function FormHidden({ name, property }: Props) {
  const { register } = useFormContext();
  return <input type={property.type} {...register(name)} />;
}
