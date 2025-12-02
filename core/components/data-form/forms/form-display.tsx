"use client";

import type { FieldDisplayProperty, FormMode } from "@/core/types/fields";
import { useFormContext } from "react-hook-form";

import { Separator } from "@/core/components/ui/separator";
import { cn } from "@/core/lib/utils";
import FormField from "../form-field";

type Props = {
  name: string;
  property: FieldDisplayProperty;
  mode: FormMode;
};

/**
 * [概要]
 * 表示専用コンポーネント
 */
export default function FormDisplay({ name, property, mode }: Props) {
  const { getValues } = useFormContext();
  const kind = property.kind ?? "text";
  if (kind === "text") {
    return (
      <FormField mode={mode} name={name} property={property}>
        <div>
          {property.displayFn
            ? property.displayFn(getValues(name))
            : getValues(name)?.toString()}
        </div>
      </FormField>
    );
  }
  if (kind === "separator") {
    return <Separator className="my-4" />;
  }
  if (kind === "description") {
    return <div className="text-sm">{property.label}</div>;
  }
  return (
    <>
      <div
        className={cn(
          kind === "h1" && "text-h1",
          kind === "h2" && "text-h2",
          kind === "h3" && "text-h3",
        )}
      >
        {property.label}
      </div>
      {property.description && (
        <div className="mt-2 text-muted-foreground">{property.description}</div>
      )}
    </>
  );
}
