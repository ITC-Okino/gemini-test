"use client";

import type { GetUserPersonalizationReturnType } from "@/app/(user)/_service/account/get-user-personalization";
import { updateUserPersonalizationAction } from "@/app/(user)/_service/account/update-user-personalization-action";
import DataDisplay from "@/core/components/data-form/data-display";
import DataForm from "@/core/components/data-form/data-form";
import { genderDisplayFn } from "@/core/lib/display-fn";
import { getOptionName } from "@/core/lib/options/get-option-name";
import {
  childGenderOptions,
  hasChildrenOptions,
  marriedOptions,
} from "@/core/lib/options/personalization-options";
import { placeholders } from "@/core/lib/utils/placeholders";
import { trimLeftZero } from "@/core/lib/utils/string";
import type { FormMode, ObjectDef } from "@/core/types/fields";
import { type YesNoUnset, YesNoUnsetEnum } from "@/db/schema/contents.enum";
import { useMemo, useState } from "react";
import { createUserPersonalizationAction } from "../../../_service/account/create-user-personalization-action";
import type { GetProviderAreaReturnType } from "../../../_service/account/get-provider-area";
import type { GetProviderInterestedGenreReturnType } from "../../../_service/account/get-user-interested-genre";
import {
  CreateUserPersonalizationModel,
  UpdateUserPersonalizationModel,
} from "../../../_service/account/models";

type Props = {
  mode: FormMode;
  areas: GetProviderAreaReturnType;
  interestedGenres: GetProviderInterestedGenreReturnType;
  data?: GetUserPersonalizationReturnType;
  routeTo?: string;
  readOnly?: boolean;
};

/**
 * [概要]
 * 利用者のパーソナル情報新規・表示・更新フォーム
 */
export default function PersonalizationForm(props: Props) {
  const [hasChildrenYesNo, setHasChildrenYesNo] = useState(
    props.data?.hasChildren,
  );

  const hasChildren =
    props.mode === "create"
      ? hasChildrenYesNo === YesNoUnsetEnum.YES
      : props.data?.hasChildren === YesNoUnsetEnum.YES;

  const objectDef = useMemo<ObjectDef>(
    () => ({
      title: "新規会員登録完了",
      fields: {
        id: { type: "hidden" },
        // お住まいのエリア
        providerArea: {
          label: "お住まいのエリア",
          type: "select",
          required: false,
          options: props.areas,
          hideEmptyOption: true,
          valueType: "string",
          placeholder: placeholders.select,
          displayFn: (value) => value || "未選択",
        },
        // 興味のあるジャンル
        interestedGenres: {
          label:
            props.mode === "create"
              ? "興味のあるジャンル（複数選択可）"
              : "興味のあるジャンル",
          type: "checkbox-list",
          required: false,
          hideLeftBorder: true,
          items: props.interestedGenres,
          displayFn: () => {
            return (
              <div>
                {props.data?.interestedGenres.length === 0
                  ? "未選択"
                  : props.data?.interestedGenres.map((genre) => (
                      <div key={genre}>{genre}</div>
                    ))}
              </div>
            );
          },
        },
        // 結婚はしていますか？
        married: {
          label: props.mode === "create" ? "結婚はしていますか？" : "結婚",
          required: false,
          type: "radio",
          orientation: "vertical",
          options: marriedOptions,
          valueType: "string",
          displayFn: (value) =>
            !value || value === YesNoUnsetEnum.UNSET
              ? "未選択"
              : getOptionName({
                  options: marriedOptions,
                  id: value,
                }),
        },
        // 子供はいますか？
        hasChildren: {
          label: props.mode === "create" ? "子どもはいますか？" : "子ども",
          required: false,
          type: "radio",
          orientation: "vertical",
          options: hasChildrenOptions,
          valueType: "string",
          displayFn: (value) =>
            !value || value === YesNoUnsetEnum.UNSET
              ? "未選択"
              : getOptionName({
                  options: hasChildrenOptions,
                  id: value,
                }),
          onValueChange: (value) => setHasChildrenYesNo(value as YesNoUnset),
        },
        ...(hasChildren
          ? {
              // 子供の生年月日と性別
              userChildren: {
                label: props.mode === "create" ? "" : "子どもの情報",
                type: "birthday-array",
                required: false,
                description: (
                  <div className="mt-4 text-sm">
                    子どもの生年月日と性別を入力してください。
                    <br />
                    入力された情報に合わせたお知らせや行政サービスのご案内が届きやすくなります。
                  </div>
                ),
                item: {
                  dateOfBirth: {
                    label: "生年月日",
                    type: "ymd",
                    required: false,
                    placeholders: {
                      year: placeholders.birthdayInputYear,
                      month: placeholders.birthdaySelectorMonth,
                      day: placeholders.birthdaySelectorDay,
                    },
                  },
                  gender: {
                    type: "radio",
                    label: "性別",
                    required: false,
                    options: childGenderOptions,
                    valueType: "string",
                    displayFn: genderDisplayFn,
                  },
                },
                addItemLabel: "子どもの情報を追加する",
              },
            }
          : undefined),
      },
    }),
    [
      props.mode,
      props.areas,
      props.interestedGenres,
      props.data?.interestedGenres,
      hasChildren,
    ],
  );

  /** フォームの形式に合わせて整形したデータ */
  const convertedData = useMemo(() => {
    if (!props.data) return undefined;

    const interestedGenres = props.interestedGenres?.reduce<
      Record<string, boolean>
    >((acc, item) => {
      acc[item.id] = Boolean(
        props.data?.interestedGenres.some((genre) => genre === item.id),
      );
      return acc;
    }, {});

    const userChildren = props.data?.userChildren.map((child) => ({
      ...child,
      dateOfBirth: {
        year: trimLeftZero(child.dateOfBirth?.substring(0, 4)),
        month: trimLeftZero(child.dateOfBirth?.substring(4, 6)),
        day: trimLeftZero(child.dateOfBirth?.substring(6)),
      },
    }));

    return {
      ...props.data,
      interestedGenres,
      userChildren,
    };
  }, [
    props.data,
    props.interestedGenres,
    props.data?.interestedGenres,
    props.data?.userChildren,
  ]);

  return (
    <div>
      {props.mode === "create" ? (
        <DataForm
          action={createUserPersonalizationAction}
          model={CreateUserPersonalizationModel}
          objectDef={objectDef}
          onSuccess={{
            // `/home` に遷移するように変更
            routeTo: props.routeTo || "/home",
            noToast: true,
            refreshSWRKey: "is-unset-personalization",
          }}
        />
      ) : props.data ? (
        // 編集画面用コンポーネント
        <DataDisplay
          action={updateUserPersonalizationAction}
          defaultValues={convertedData}
          model={UpdateUserPersonalizationModel}
          objectDef={objectDef}
          readOnly={props.readOnly}
          updateKeys={{
            id: props.data.id,
          }}
          onSuccess={{
            refreshSWRKey: "is-unset-personalization",
          }}
        />
      ) : null}
    </div>
  );
}
