"use client";

import type { FieldGroupProperty, FormMode } from "@/core/types/fields";

import { cn } from "@/core/lib/utils";
import FormField from "../form-field";
import FormTypeRenderer from "../form-type-renderer";

type Props = {
  name: string;
  property: FieldGroupProperty;
  mode: FormMode;
};

/**
 * [概要]
 *  入れ子構造
 *
 */
export default function FormGroup({ name, property, mode }: Props) {
  const subKeys = Object.keys(property.fields ?? {});
  return (
    <FormField mode={mode} name={name} property={property}>
      <div
        className={cn(
          "flex w-full flex-col py-2",
          property.mini ? "gap-2" : "gap-8 border-l pl-4",
        )}
      >
        {mode !== "display" && property.groupDescription && (
          <span className="text-caption text-muted-foreground">
            {property.groupDescription}
          </span>
        )}
        {subKeys.map((childName) => {
          const childProperty = property.fields[childName];
          return childProperty ? (
            <FormTypeRenderer
              key={childName}
              mode={mode}
              name={`${name}.${childName}`}
              property={childProperty}
            />
          ) : null;
        })}
      </div>
    </FormField>
  );
}
