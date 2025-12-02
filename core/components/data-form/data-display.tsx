"use client";

import type { ObjectDef } from "@/core/types/fields";
import { get } from "es-toolkit/compat";

import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { useMobileFirst } from "@/core/lib/hooks/use-mobile-first";
import { cn } from "@/core/lib/utils";
import type {
  ValibotAsyncSchema,
  ValibotSchema,
} from "@/core/lib/valibot/type";
import FormEdit from "./form-edit";
import FormTypeRenderer from "./form-type-renderer";

type Props = {
  objectDef: ObjectDef;
  model: ValibotSchema | ValibotAsyncSchema;
  action: // biome-ignore lint/suspicious/noExplicitAny: <explanation>
    | ((props: { data: any }) => Promise<
        // biome-ignore lint/suspicious/noExplicitAny: <explanation>
        | { ok: true; data?: any }
        | {
            ok: false;
            cause: ErrorResponseBody;
          }
      >)
    | null;
  baseUrl?: string;
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  defaultValues?: { [x: string]: any };
  // 更新のキーとなる値
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  updateKeys?: { [x: string]: any };
  readOnly?: boolean; // trueの場合、編集不可
  onSuccess?: {
    refreshSWRKey?: string; // 成功時のSWRキー。未指定ならキャッシュをクリアしない
  };
};

/**
 * [概要]
 * 表示・登録・更新フォーム
 */
export default function DataDisplay(props: Props) {
  const fieldKeys = Object.keys(props.objectDef.fields);
  const isMobileFirst = useMobileFirst();

  return (
    <div
      className={cn("grid gap-5 p-1", isMobileFirst ? "w-full" : "max-w-md")}
    >
      <div className={cn("grid gap-6")}>
        {fieldKeys.map((name) => {
          const property = props.objectDef.fields[name];
          const defaultValue = get(props.defaultValues, name);
          if (property.createOnly) {
            return null;
          }
          return (
            <FormEdit
              action={props.action}
              baseUrl={props.baseUrl}
              defaultValues={{
                [name]: defaultValue,
                ...props.updateKeys,
              }}
              hideClearButton={property.hideClearButton}
              hideSaveButton={property.hideSaveButton}
              key={name}
              model={props.model}
              name={name}
              property={property}
              // 画像はコンポーネントの中でフォームを送信するため、ここでは表示専用としておく。
              readOnly={props.readOnly || property.type === "image"}
              onSuccess={props.onSuccess}
            >
              {(mode) => (
                <FormTypeRenderer
                  key={name}
                  mode={mode}
                  name={name}
                  property={property}
                />
              )}
            </FormEdit>
          );
        })}
      </div>
    </div>
  );
}
