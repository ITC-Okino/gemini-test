"use client";

import type { GetPointEventReturnType } from "@/app/_service/point/get-point-event";
import type { ListPointCategoriesType } from "@/app/_service/point/list-point-categories";
import DataDisplay from "@/core/components/data-form/data-display";
import DataForm from "@/core/components/data-form/data-form";
import { DateTime } from "@/core/lib/date";
import { numberDisplayFn } from "@/core/lib/display-fn";
import { getOptionName } from "@/core/lib/options/get-option-name";
import { pointEventPointConditionOptions } from "@/core/lib/options/point-options";
import { placeholders } from "@/core/lib/utils/placeholders";
import type { FormMode, ObjectDef } from "@/core/types/fields";
import { PointEventPointConditionEnum } from "@/db/schema/point.enum";
import { useMemo } from "react";
import { createPointEventAction } from "../_service/create-point-event-action";
import {
  CreatePointEventModel,
  UpdatePointEventModel,
} from "../_service/models";
import { updatePointEventAction } from "../_service/update-point-event-action";
import { ProviderDivisionCombobox } from "./provoder-division-combobox";

type Props = {
  mode?: FormMode;
  data?: GetPointEventReturnType;
  pointCategories: ListPointCategoriesType;
  providerDivisionOptions: { id: string; name: string }[];
  readOnly?: boolean;
};

/**
 * [概要]
 * ポイントイベントの登録・更新フォーム
 */
export default function PointEventForm({
  mode = "create",
  data,
  pointCategories,
  providerDivisionOptions,
  readOnly = false,
}: Props) {
  // 開始日を過ぎているか（当日も含む）
  const isStarted = data?.validPeriod.validFrom
    ? DateTime.now().startOf("day") >=
      DateTime.fromJSDate(data.validPeriod.validFrom).startOf("day")
    : false;

  // フォームの定義
  const objectDef: ObjectDef = useMemo(
    () => ({
      title: "ポイントイベント",
      fields: {
        id: {
          type: "hidden",
        },
        name: {
          label: "タイトル",
          required: true,
          type: "text",
          placeholder: placeholders.pointEventName,
        },
        rewardPoint: {
          label: "ポイント数",
          required: true,
          type: data ? "display" : "number", // 更新時は表示のみ
          placeholder: placeholders.pointEventRewardPoint,
          displayFn: numberDisplayFn,
        },
        providerDivision: {
          label: "部門",
          type: "combobox",
          combobox: ({ name, value, defaultName, onChangeValue }) => {
            return (
              <ProviderDivisionCombobox
                name={name}
                options={providerDivisionOptions}
                value={value}
                defaultName={defaultName}
                onChangeValue={(changed) => {
                  onChangeValue(changed);
                }}
              />
            );
          },
          valueType: "string",
          placeholder: placeholders.select,
          subText: "部門管理で設定した部門から選択できます。",
          readOnly: mode !== "create",
          displayFn(value) {
            return getOptionName({
              options: providerDivisionOptions,
              id: value.id,
            });
          },
        },
        pointCategoryId: {
          label: "ポイント種別",
          required: true,
          type: data ? "display" : "radio", // 更新時は表示のみ
          placeholder: placeholders.select,
          options: pointCategories,
          valueType: "string",
          displayFn(value) {
            return getOptionName({ options: pointCategories, id: value });
          },
        },
        pointCondition: {
          label: "ポイント付与条件",
          required: true,
          type: data ? "display" : "radio", // 更新時は表示のみ
          options: pointEventPointConditionOptions,
          valueType: "string",
          displayFn(value) {
            return getOptionName({
              options: pointEventPointConditionOptions,
              id: value,
            });
          },
        },
        limitPoint: {
          label: "上限ポイント数",
          required: true,
          type: "number",
          placeholder: placeholders.pointEventLimitPoint,
          displayFn: numberDisplayFn,
        },
        validPeriod: {
          label: "イベント開催期間",
          type: "group",
          fields: {
            validFrom: {
              label: "開始日",
              required: true,
              type: isStarted ? "display" : "date", // 開始日を過ぎている場合は編集不可
              displayFn(value) {
                return DateTime.fromJSDate(value).toFormat("yyyy年M月d日");
              },
            },
            validTo: {
              label: "終了日",
              required: true,
              type: "date",
            },
          },
          hideClearButton: true,
        },
        mapPosition: {
          label: "位置情報",
          type: "map-position",
          subText:
            "ポイントを付与する場所をピンで指定し、座標を取得してください",
        },
        description: {
          label: "備考（内部用確認メモ）",
          required: false,
          type: "textarea",
          placeholder: placeholders.pointEventDescription,
        },
      },
    }),
    [pointCategories, data, isStarted, providerDivisionOptions, mode],
  );

  return (
    <div>
      {mode === "create" ? (
        <DataForm
          baseUrl="./"
          action={createPointEventAction}
          model={CreatePointEventModel}
          objectDef={objectDef}
          defaultValues={{
            validPeriod: {
              validFrom: undefined,
              validTo: undefined,
            },
            pointCategoryId: pointCategories[0].id,
            pointCondition: PointEventPointConditionEnum.ONCE_PER_DAY,
          }}
        />
      ) : data ? (
        <DataDisplay
          action={updatePointEventAction}
          model={UpdatePointEventModel}
          objectDef={objectDef}
          defaultValues={data}
          updateKeys={{
            id: data.id,
          }}
          readOnly={readOnly}
        />
      ) : null}
    </div>
  );
}
