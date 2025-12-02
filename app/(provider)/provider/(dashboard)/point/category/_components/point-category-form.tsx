"use client";

import DataDisplay from "@/core/components/data-form/data-display";
import DataForm from "@/core/components/data-form/data-form";
import { placeholders } from "@/core/lib/utils/placeholders";
import type { FormMode, ObjectDef } from "@/core/types/fields";
import { useMemo } from "react";
import { createPointCategoryAction } from "../_service/create-point-category-action";
import type { ListPointCategoriesType } from "../_service/list-point-categories";
import {
  CreatePointCategoryModel,
  UpdatePointCategoryModel,
} from "../_service/models";
import { updatePointCategoryAction } from "../_service/update-point-category-action";

type Props = {
  mode: FormMode;
  readonly?: boolean;
  data?: ListPointCategoriesType[0];
};

/**
 * [概要]
 * ポイント種別の登録・更新フォーム
 */
export default function PointCategoryForm(props: Props) {
  // フォームの定義
  const objectDef: ObjectDef = useMemo(
    () => ({
      title: "ポイント種別",
      fields: {
        id: {
          type: "hidden",
        },
        // 種別名
        name: {
          label: "ポイント種別名",
          required: true,
          type: "text",
          placeholder: placeholders.pointCategoryName,
        },
        // 説明
        description: {
          label: "説明文",
          required: true,
          type: "textarea",
          placeholder: placeholders.pointCategoryDescription,
        },
      },
    }),
    [],
  );

  return (
    <div>
      {props.mode === "create" ? (
        <DataForm
          baseUrl="./"
          action={createPointCategoryAction}
          model={CreatePointCategoryModel}
          objectDef={objectDef}
        />
      ) : props.data ? (
        <DataDisplay
          action={updatePointCategoryAction}
          defaultValues={props.data}
          model={UpdatePointCategoryModel}
          objectDef={objectDef}
          updateKeys={{
            id: props.data.id,
          }}
          readOnly={props.data.fixed || props.readonly}
        />
      ) : null}
    </div>
  );
}
