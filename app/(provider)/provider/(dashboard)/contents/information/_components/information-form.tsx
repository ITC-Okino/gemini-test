"use client";

import DataDisplay from "@/core/components/data-form/data-display";
import DataForm from "@/core/components/data-form/data-form";
import { dateFormat } from "@/core/lib/date";
import { getShortId } from "@/core/lib/utils/id";
import { placeholders } from "@/core/lib/utils/placeholders";
import { subtexts } from "@/core/lib/utils/subtexts";
import type { FormMode, ObjectDef } from "@/core/types/fields";
import {
  DisplayTargetEnum,
  type DisplayTargetType,
} from "@/db/schema/contents.enum";
import { useStore } from "@nanostores/react";
import { atom } from "nanostores";
import { useMemo } from "react";
import React from "react";
import { getDisplayObjectDef } from "../../_components/get-display-objectdef";
import { convertStringToCheckboxList } from "../../_service/utils/convert-checkbox-list-to-string";
import { createInformationAction } from "../_service/create-information-action";
import type { GetInformationType } from "../_service/get-information";
import {
  CreateInformationModel,
  UpdateInformationModel,
} from "../_service/models";
import { updateInformationAction } from "../_service/update-information-action";

type Props = {
  mode: FormMode;
  data?: GetInformationType;
};

const $displayTarget = atom<DisplayTargetType>(DisplayTargetEnum.ALL);
/**
 * [概要]
 * お知らせの登録・更新フォーム
 */
export default function InformationForm({ mode, data }: Props) {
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

    return {
      title: "お知らせ",
      fields: {
        title: {
          label: "タイトル",
          required: true,
          type: "text",
          placeholder: placeholders.informationTitle,
          subText: subtexts.descriptionLength,
        },
        slug: {
          label: "スラッグ",
          required: true,
          type: "text",
          placeholder: placeholders.informationSlug,
          subText: (
            <>
              お知らせページのパスとして表示されます。
              <br />
              英数小文字とハイフンのみ利用できます。3-32文字で設定してください。
            </>
          ),
        },
        displayContentSettingsLabel: {
          label: "表示内容の設定",
          type: "display",
          kind: "h3",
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
          placeholder: placeholders.informationContent,
          hideEditButton: true, // 編集ボタンを表示しない
          onEdit: async (contents, heading) => {
            // 編集時は、編集結果をここで受け取ってDB更新する。（フォームの編集ボタンを表示しないため）
            // 編集結果が、編集前と同じ場合は、更新しない
            if (!data?.id || contents === data.body?.content) {
              return;
            }
            await updateInformationAction({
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
        displayTargetLabel: {
          label: "表示範囲の設定",
          type: "display",
          kind: "h3",
        },
        displayTarget: {
          type: "group",
          fields: displayFields,
        },
      },
    };
  }, [selectedDisplayTarget, data]);

  return (
    <div>
      {mode === "create" ? (
        <DataForm
          baseUrl="./"
          action={createInformationAction}
          model={CreateInformationModel}
          objectDef={objectDef}
          defaultValues={{
            // slugの初期値は日付とランダムな5文字の組み合わせ
            slug: `${dateFormat(new Date(), "yyyyMMdd")}-${getShortId(5)}`,
            body: {
              content: "",
              heading: "",
            },
            displayTarget: {
              displayTarget: DisplayTargetEnum.ALL,
              priorityPeriod: undefined,
            },
          }}
        />
      ) : data ? (
        <DataDisplay
          action={updateInformationAction}
          model={UpdateInformationModel}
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
