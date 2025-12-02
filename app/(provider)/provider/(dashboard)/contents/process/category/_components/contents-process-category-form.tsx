"use client";

import DataDisplay from "@/core/components/data-form/data-display";
import DataForm from "@/core/components/data-form/data-form";
import { placeholders } from "@/core/lib/utils/placeholders";
import type { FormMode, ObjectDef } from "@/core/types/fields";
import {
  DisplayTargetEnum,
  type DisplayTargetType,
} from "@/db/schema/contents.enum";
import { useStore } from "@nanostores/react";
import { atom } from "nanostores";
import React, { useMemo } from "react";
import { getDisplayObjectDef } from "../../../_components/get-display-objectdef";
import { convertStringToCheckboxList } from "../../../_service/utils/convert-checkbox-list-to-string";
import createContentsProcessCategoryAction from "../_service/create-contents-process-category-action";
import type { GetContentsProcessCategoryType } from "../_service/get-contents-process-category";
import {
  CreateContentsProcessCategoryModel,
  UpdateContentsProcessCategoryModel,
} from "../_service/models";
import updateContentsProcessCategoryAction from "../_service/update-contents-process-category-action";

type Props = {
  mode: FormMode;
  data?: GetContentsProcessCategoryType;
};

const $displayTarget = atom<DisplayTargetType>(DisplayTargetEnum.ALL);

/**
 * [概要]
 * 手続きカテゴリフォーム
 */
export default function ContentsProcessCategoryForm({ mode, data }: Props) {
  const selectedDisplayTarget = useStore($displayTarget);

  React.useEffect(() => {
    // 新規起動時にatomを初期化する。
    $displayTarget.set(
      data?.displayTarget.displayTarget ?? DisplayTargetEnum.ALL,
    );
  }, [data?.displayTarget.displayTarget]);

  const objectDef: ObjectDef = useMemo(() => {
    // 表示条件のオブジェクト定義を取得する
    const displayFields = getDisplayObjectDef({
      selectedDisplayTarget,
      displayTargetStore: $displayTarget,
    });

    // 優先表示期間、検索条件の種類を除いた表示条件のオブジェクト定義を取得する
    const { priorityPeriod, searchCondition, ...fields } = displayFields;

    return {
      title: "手続きカテゴリ",
      fields: {
        // カテゴリ名
        name: {
          label: "カテゴリ名",
          required: true,
          type: "text",
          placeholder: placeholders.processCategoryName,
        },

        // 表示範囲の設定
        displayTarget: {
          label: "表示範囲の設定",
          type: "group",
          fields,
        },
      },
    };
  }, [selectedDisplayTarget]);

  return (
    <div>
      {mode === "create" ? (
        <DataForm
          baseUrl="./"
          action={createContentsProcessCategoryAction}
          model={CreateContentsProcessCategoryModel}
          objectDef={objectDef}
          defaultValues={{
            displayTarget: {
              displayTarget: DisplayTargetEnum.ALL,
            },
          }}
        />
      ) : data ? (
        <DataDisplay
          action={updateContentsProcessCategoryAction}
          model={UpdateContentsProcessCategoryModel}
          objectDef={objectDef}
          defaultValues={{
            ...data,
            displayTarget: {
              ...data.displayTarget,
              interestedGenres: convertStringToCheckboxList(
                data.displayTarget.interestedGenres,
              ),
              residenceArea: convertStringToCheckboxList(
                data.displayTarget.residenceArea,
              ),
            },
          }}
          updateKeys={{
            id: data.id,
          }}
        />
      ) : null}
    </div>
  );
}
