"use client";

import type { FormMode, ObjectDef } from "@/core/types/fields";
import { useMemo } from "react";

import DataDisplay from "@/core/components/data-form/data-display";
import DataForm from "@/core/components/data-form/data-form";
import { placeholders } from "@/core/lib/utils/placeholders";
import { Pencil } from "lucide-react";
import { createProviderDivisionAction } from "../_service/create-division-action";
import type { GetProviderDivisionReturnType } from "../_service/get-provider-division";
import {
  CreateProviderDivisionModel,
  UpdateProviderDivisionModel,
} from "../_service/model";
import { updateProviderDivisionAction } from "../_service/update-provider-division-action";

type Props = {
  mode: FormMode;
  divisionCustomId?: string;
  data?: GetProviderDivisionReturnType;
  readonly?: boolean;
};

/**
 * [概要]
 * 自治体の部門登録、更新フォーム
 */
export default function ProviderDivisionForm({
  mode,
  divisionCustomId,
  data,
  readonly = false,
}: Props) {
  // フォームの定義
  const objectDef: ObjectDef = useMemo(
    () => ({
      title: "部門",
      fields: {
        id: {
          type: "hidden",
        },
        // 部門コード
        customId: {
          label: "部門ID",
          required: true,
          type: "text",
          placeholder: placeholders.divisionCustomId,
        },
        // 部門名
        name: {
          label: "部門名",
          required: true,
          type: "text",
          placeholder: placeholders.divisionName,
        },
        // 署名
        signature: {
          label: "署名",
          required: false,
          type: "richtext",
          placeholder: placeholders.divisionSignature,
          buttonLabel: readonly ? "署名を表示" : "署名を編集",
          buttonIcon: <Pencil className="mr-2 size-4" />,
          hideEditButton: true, // 編集ボタンを表示しない
          readOnly: readonly,
          onEdit: async (contents) => {
            // 編集時は、編集結果をここで受け取ってDB更新する。（フォームの編集ボタンを表示しないため）
            // 編集結果が、編集前と同じ場合は、更新しない
            if (!data?.id || contents === data.signature?.content) {
              return;
            }
            await updateProviderDivisionAction({
              data: {
                id: data.id,
                signature: {
                  content: contents,
                },
              },
            });
          },
        },
      },
    }),
    [data, readonly],
  );

  return (
    <div>
      {mode === "create" ? (
        <DataForm
          action={createProviderDivisionAction}
          baseUrl="./"
          model={CreateProviderDivisionModel}
          objectDef={objectDef}
          defaultValues={{
            customId: divisionCustomId,
          }}
        />
      ) : data ? (
        <DataDisplay
          action={updateProviderDivisionAction}
          defaultValues={{
            ...data,
          }}
          model={UpdateProviderDivisionModel}
          objectDef={objectDef}
          updateKeys={{
            id: data.id,
          }}
          readOnly={readonly}
        />
      ) : null}
    </div>
  );
}
