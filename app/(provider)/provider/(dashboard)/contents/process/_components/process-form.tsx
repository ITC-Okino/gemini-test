"use client";

import DataDisplay from "@/core/components/data-form/data-display";
import DataForm from "@/core/components/data-form/data-form";
import { placeholders } from "@/core/lib/utils/placeholders";
import { subtexts } from "@/core/lib/utils/subtexts";
import type { FormMode, ObjectDef } from "@/core/types/fields";
import {
  DisplayTargetEnum,
  type DisplayTargetType,
} from "@/db/schema/contents.enum";
import { useStore } from "@nanostores/react";
import { atom } from "nanostores";
import React, { useMemo } from "react";
import { getDisplayObjectDef } from "../../_components/get-display-objectdef";
import { convertStringToCheckboxList } from "../../_service/utils/convert-checkbox-list-to-string";
import { createProcessAction } from "../_service/create-process-action";
import type { GetProcessType } from "../_service/get-process";
import type { ListProcessCategoriesType } from "../_service/list-process-categories";
import { CreateProcessModel, UpdateProcessModel } from "../_service/models";
import { updateProcessAction } from "../_service/update-process-action";

type Props = {
  mode: FormMode;
  data?: GetProcessType;
  categories: ListProcessCategoriesType;
};

const $displayTarget = atom<DisplayTargetType>(DisplayTargetEnum.ALL);

/**
 * [概要]
 * 手続き情報の登録・更新フォーム
 */
export default function ProcessForm({ mode, data, categories }: Props) {
  const selectedDisplayTarget = useStore($displayTarget);

  React.useEffect(() => {
    // 新規起動時にatomを初期化する。
    $displayTarget.set(
      data?.displayTarget.displayTarget ?? DisplayTargetEnum.ALL,
    );
  }, [data?.displayTarget.displayTarget]);

  // フォームの定義
  const objectDef: ObjectDef = useMemo(() => {
    const displayFields = getDisplayObjectDef({
      selectedDisplayTarget,
      displayTargetStore: $displayTarget,
    });

    // 優先表示期間を除いた表示条件のオブジェクト定義を取得する
    const { priorityPeriod, searchCondition, ...fields } = displayFields;

    return {
      title: "手続き情報",
      fields: {
        title: {
          label: "手続き名",
          required: true,
          type: "text",
          placeholder: placeholders.processTitle,
          subText: subtexts.titleLength,
        },
        categoryId: {
          label: "カテゴリ",
          required: true,
          hideClearButton: true,
          type: "radio",
          valueType: "string",
          orientation: "horizontal-2col",
          options: [
            ...categories.map((category) => ({
              id: category.id,
              name: category.name,
            })),
          ],
          displayFn: (value) => {
            const category = categories.find((c) => c.id === value);
            return category?.name ?? "未設定";
          },
        },
        linkUrl: {
          label: "遷移先URL",
          required: true,
          type: "url",
          placeholder: placeholders.localLinkUrl,
        },
        frequentlyUsed: {
          label: "よく利用される手続き",
          checkboxLabel: "表示する",
          required: false,
          type: "checkbox",
          valueType: "boolean",
          displayFn: (value) => (value ? "表示する" : "表示しない"),
        },
        displayOrder: {
          label: "表示順位",
          required: false,
          type: "number",
          placeholder: placeholders.processDisplayOrder,
          subText:
            "手続きカテゴリの中で表示の優先順位を設定したい場合は数字を入力してください。未設定の場合と数字が重複する場合は公開日順で表示されます。",
        },
        iconUrl: {
          label: "アイコン",
          type: "image",
          uploadPath: "/contents-process",
          subText: subtexts.imageSubText,
          onEdit: async (url: string) => {
            if (!data?.id) return;
            await updateProcessAction({
              data: {
                id: data.id,
                iconUrl: url,
              },
            });
          },
          onDelete: async () => {
            if (!data?.id) return;
            await updateProcessAction({
              data: {
                id: data.id,
                iconUrl: null,
              },
            });
          },
        },
        displayTarget: {
          label: "表示範囲の設定",
          type: "group",
          fields,
        },
      },
    };
  }, [selectedDisplayTarget, data, categories]);

  return (
    <div>
      {mode === "create" ? (
        <DataForm
          baseUrl="./"
          action={createProcessAction}
          model={CreateProcessModel}
          objectDef={objectDef}
          defaultValues={{
            categoryId: categories.length > 0 ? categories[0].id : undefined,
            displayTarget: {
              displayTarget: DisplayTargetEnum.ALL,
            },
          }}
        />
      ) : data ? (
        <DataDisplay
          action={updateProcessAction}
          model={UpdateProcessModel}
          objectDef={objectDef}
          defaultValues={{
            ...data,
            frequentlyUsed: data.frequentlyUsed ?? false,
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
