"use client";

/**
 * [概要]
 * Form Fieldの必須マーク
 */
export default function FieldRequired({
  required,
  name,
}: {
  required?: boolean;
  name: string;
}) {
  return required ? (
    <div
      className="flex h-5 items-center justify-center rounded-full bg-destructive px-2 text-destructive-foreground text-xs leading-5"
      data-testid={`${name}-required`}
    >
      必須
    </div>
  ) : null;
}
