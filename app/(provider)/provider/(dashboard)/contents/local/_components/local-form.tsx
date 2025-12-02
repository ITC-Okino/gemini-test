"use client";

import DataDisplay from "@/core/components/data-form/data-display";
import DataForm from "@/core/components/data-form/data-form";
import { getShortIdWithDate } from "@/core/lib/utils/id";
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
import { createLocalAction } from "../_service/create-local-action";
import type { GetLocalType } from "../_service/get-local";
import type { ListLocalCategoriesType } from "../_service/list-local-categories";
import { CreateLocalModel, UpdateLocalModel } from "../_service/models";
import { updateLocalAction } from "../_service/update-local-action";

type Props = {
  mode: FormMode;
  data?: GetLocalType;
  categories: ListLocalCategoriesType;
};

const $displayTarget = atom<DisplayTargetType>(DisplayTargetEnum.ALL);

/**
 * [概要]
 * 地域情報の登録・更新フォーム
 */
export default function LocalForm({ mode, data, categories }: Props) {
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
      title: "地域情報",
      fields: {
        title: {
          label: "タイトル",
          required: true,
          type: "text",
          placeholder: placeholders.localTitle,
          subText: subtexts.titleLength,
        },
        description: {
          label: "一覧用テキスト",
          required: true,
          type: "textarea",
          placeholder: placeholders.localDescription,
          subText: subtexts.localDescription,
        },
        slug: {
          label: "スラッグ",
          required: true,
          type: "text",
          placeholder: placeholders.localSlug,
          subText: (
            <>
              お知らせページのパスとして表示されます。
              <br />
              英数小文字とハイフンのみ利用できます。3-32文字で設定してください。
            </>
          ),
        },
        image: {
          label: "メイン画像",
          required: true,
          type: "image",
          uploadPath: "/contents-local",
          onEdit: async (url: string) => {
            if (!data?.id) return;
            await updateLocalAction({
              data: {
                id: data.id,
                image: url,
              },
            });
          },
          onDelete: () => {},
        },
        categoryId: {
          label: "カテゴリ",
          required: false,
          hideClearButton: true,
          type: "radio",
          valueType: "string",
          orientation: "horizontal-2col",
          options: [
            { id: "unset", name: "カテゴリを設定しない" },
            ...categories.map((category) => ({
              id: category.id,
              name: category.name,
            })),
          ],
          displayFn: (value) => {
            if (!value) return "カテゴリを設定しない";
            const category = categories.find((c) => c.id === value);
            if (!category) return "カテゴリを設定しない";
            return category.name;
          },
        },
        displayContentSettingsLabel: {
          label: "表示内容の設定",
          type: "display",
          kind: "h2",
          description: (
            <>
              リンクの遷移先または本文を設定できます。
              <br />
              遷移先URLが設定されている場合は、本文が入力されていてもURLに遷移します。
            </>
          ),
        },
        linkUrl: {
          label: "遷移先URL",
          required: false,
          type: "url",
          placeholder: placeholders.localLinkUrl,
        },
        body: {
          label: "本文",
          required: false,
          type: "richtext",
          placeholder: placeholders.localContent,
          hideEditButton: true,
          onEdit: async (contents, heading) => {
            // 編集時は、編集結果をここで受け取ってDB更新する。（フォームの編集ボタンを表示しないため）
            // 編集結果が、編集前と同じ場合は、更新しない
            if (!data?.id || contents === data.body?.content) {
              return;
            }
            await updateLocalAction({
              data: {
                id: data?.id,
                body: {
                  content: contents ?? "",
                  heading: heading ?? "",
                },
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
          action={createLocalAction}
          model={CreateLocalModel}
          objectDef={objectDef}
          defaultValues={{
            slug: getShortIdWithDate(),
            body: {
              content: "",
            },
            categoryId: "unset",
            displayTarget: {
              displayTarget: DisplayTargetEnum.ALL,
            },
          }}
        />
      ) : data ? (
        <DataDisplay
          action={updateLocalAction}
          model={UpdateLocalModel}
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
            categoryId: data.categoryId ?? "unset",
          }}
          updateKeys={{
            id: data.id,
          }}
        />
      ) : null}
    </div>
  );
}
