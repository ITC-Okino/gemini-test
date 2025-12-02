"use client";

import { siteConfig } from "@/app/_config/site-config";
import { ageDisplayFn, checkboxListDisplayFn } from "@/core/lib/display-fn";
import {
  contentsDisplayTargetOptions,
  contentsPriorityPeriodOptions,
  hasChildrenOptions,
  marriedOptions,
  searchConditionOptions,
} from "@/core/lib/options/contents-options";
import { getOptionName } from "@/core/lib/options/get-option-name";
import { childGenderOptions } from "@/core/lib/options/personalization-options";
import { placeholders } from "@/core/lib/utils/placeholders";
import { subtexts } from "@/core/lib/utils/subtexts";
import type { FieldsDef, SelectOption } from "@/core/types/fields";
import {
  DisplayTargetEnum,
  type DisplayTargetType,
} from "@/db/schema/contents.enum";
import type { WritableAtom } from "nanostores";

// エリアのオプション
const areaOptions: SelectOption[] = siteConfig.provider.settings.area.map(
  (area) => ({
    id: area,
    name: area,
  }),
);
// ジャンルのオプション
const genreOptions: SelectOption[] =
  siteConfig.provider.settings.interestGenre.map((genre) => ({
    id: genre,
    name: genre,
  }));

// 表示条件のオブジェクト定義を取得する
export function getDisplayObjectDef(props: {
  selectedDisplayTarget: DisplayTargetType;
  displayTargetStore: WritableAtom<DisplayTargetType>;
}): FieldsDef {
  const { selectedDisplayTarget, displayTargetStore } = props;

  if (selectedDisplayTarget === DisplayTargetEnum.CONDITIONAL) {
    // 条件ありの場合
    return {
      priorityPeriod: {
        label: "優先表示期間（日数）",
        required: true,
        type: "select",
        options: contentsPriorityPeriodOptions,
        valueType: "number",
        placeholder: placeholders.select,
        subText: subtexts.contentsPriorityPeriod,
        displayFn: (value) => {
          return getOptionName({
            options: contentsPriorityPeriodOptions,
            id: value?.toString(),
          });
        },
      },
      displayTarget: {
        label: "表示対象者",
        required: true,
        type: "radio",
        options: contentsDisplayTargetOptions,
        valueType: "string",
        store: displayTargetStore,
        displayFn: (value) => {
          return getOptionName({
            options: contentsDisplayTargetOptions,
            id: value,
          });
        },
      },
      // 検索条件 AND検索 or OR検索
      searchCondition: {
        required: false,
        type: "radio",
        options: searchConditionOptions,
        valueType: "string",
        displayFn: (value) => {
          return getOptionName({
            options: searchConditionOptions,
            id: value,
          });
        },
      },
      memberAge: {
        label: "会員本人の年齢",
        type: "group",
        mini: true,
        fields: {
          memberAgeMin: {
            required: false,
            type: "number",
            placeholder: placeholders.ageMin,
            postFix: "歳以上",
            displayFn: (value) =>
              ageDisplayFn({
                value,
                noValueText: "下限未設定",
                postFix: "歳 以上",
              }),
          },
          memberAgeMax: {
            required: false,
            type: "number",
            placeholder: placeholders.ageMax,
            postFix: "歳未満",
            displayFn: (value) =>
              ageDisplayFn({
                value,
                noValueText: "上限未設定",
                postFix: "歳 未満",
              }),
          },
        },
      },
      residenceArea: {
        label: "居住エリア（複数選択可能）",
        required: false,
        type: "checkbox-list",
        items: areaOptions,
        hideLeftBorder: true,
        displayFn: checkboxListDisplayFn,
      },
      interestedGenres: {
        label: "興味ジャンル（複数選択可能）",
        required: false,
        type: "checkbox-list",
        items: genreOptions,
        hideLeftBorder: true,
        displayFn: checkboxListDisplayFn,
      },
      married: {
        label: "結婚",
        required: false,
        type: "radio",
        orientation: "horizontal",
        options: marriedOptions,
        valueType: "string",
        displayFn: (value) => {
          return getOptionName({
            options: marriedOptions,
            id: value,
          });
        },
      },
      hasChildren: {
        label: "子ども",
        required: false,
        type: "radio",
        orientation: "horizontal",
        options: hasChildrenOptions,
        valueType: "string",
        displayFn: (value) => {
          return getOptionName({
            options: hasChildrenOptions,
            id: value,
          });
        },
      },
      childGender: {
        label: "子どもの性別",
        required: false,
        type: "radio",
        orientation: "horizontal",
        options: childGenderOptions,
        valueType: "string",
        displayFn: (value) => {
          return getOptionName({
            options: childGenderOptions,
            id: value,
          });
        },
      },
      childAge: {
        label: "子どもの年齢",
        type: "group",
        mini: true,
        fields: {
          childAgeMin: {
            required: false,
            type: "number",
            placeholder: placeholders.childAgeMin,
            postFix: "歳以上",
            displayFn: (value) =>
              ageDisplayFn({
                value,
                noValueText: "下限未設定",
                postFix: "歳 以上",
              }),
          },
          childAgeMax: {
            required: false,
            type: "number",
            placeholder: placeholders.childAgeMax,
            postFix: "歳未満",
            displayFn: (value) =>
              ageDisplayFn({
                value,
                noValueText: "上限未設定",
                postFix: "歳 未満",
              }),
          },
        },
      },
    };
  }

  // 条件なしの場合
  return {
    priorityPeriod: {
      label: "優先表示期間（日数）",
      required: true,
      type: "select",
      options: contentsPriorityPeriodOptions,
      valueType: "number",
      placeholder: placeholders.select,
      subText: subtexts.contentsPriorityPeriod,
    },
    displayTarget: {
      label: "表示対象者",
      required: true,
      type: "radio",
      options: contentsDisplayTargetOptions,
      valueType: "string",
      store: displayTargetStore,
      displayFn: (value) => {
        return getOptionName({
          options: contentsDisplayTargetOptions,
          id: value,
        });
      },
    },
  };
}
