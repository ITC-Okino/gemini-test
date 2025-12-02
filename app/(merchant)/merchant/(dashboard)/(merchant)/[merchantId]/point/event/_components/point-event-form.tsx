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
  UpdatePointEventAfterApprovalModel,
  UpdatePointEventBeforeApprovalModel,
} from "../_service/model";
import { updatePointEventAfterApprovalAction } from "../_service/update-point-event-after-approval-action";
import { updatePointEventBeforeApprovalAction } from "../_service/update-point-event-before-approval-action";

type Props = {
  mode?: FormMode;
  data?: GetPointEventReturnType;
  merchantId: string;
  pointCategories: ListPointCategoriesType;
  readOnly?: boolean;
  storeOptions: { id: string; name: string }[];
};

/**
 * [概要]
 * ポイントイベントの登録・更新フォーム
 */
export default function PointEventForm({
  mode = "create",
  data,
  merchantId,
  pointCategories,
  readOnly = false,
  storeOptions,
}: Props) {
  const isBeforeApproval = data?.applicationStatus !== "APPROVED";

  // フォームの定義
  const objectDef: ObjectDef = useMemo(
    () => ({
      title: "ポイントイベント",
      fields: {
        id: {
          type: "hidden",
        },
        merchantId: {
          type: "hidden",
        },
        name: {
          label: "タイトル",
          required: true,
          type: isBeforeApproval ? "text" : "display", // 承認前の場合は編集可能
          placeholder: placeholders.pointEventName,
        },
        rewardPoint: {
          label: "ポイント数",
          required: true,
          type: isBeforeApproval ? "number" : "display", // 承認前の場合は編集可能
          placeholder: placeholders.pointEventRewardPoint,
          displayFn: numberDisplayFn,
        },
        merchantStoreIds: {
          label: "対象店舗",
          type: isBeforeApproval ? "checkbox-list" : "display", // 承認前の場合は編集可能
          hideLeftBorder: true,
          items: storeOptions,
          displayFn: () => {
            return (
              <div>
                {data?.merchantStoreIds && data.merchantStoreIds.length > 0 ? (
                  data.merchantStoreIds.map((storeId) => {
                    const storeName = storeOptions.find(
                      (store) => store.id === storeId,
                    )?.name;
                    return <div key={storeId}>{storeName}</div>;
                  })
                ) : (
                  <div>未設定</div>
                )}
              </div>
            );
          },
        },
        pointCategoryId: {
          label: "ポイント種別",
          required: true,
          type: isBeforeApproval ? "radio" : "display", // 承認前の場合は編集可能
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
          type: isBeforeApproval ? "radio" : "display", // 承認前の場合は編集可能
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
          type: isBeforeApproval ? "number" : "display", // 承認前の場合は編集可能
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
              type: isBeforeApproval ? "date" : "display", // 承認前の場合は編集可能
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
          type: isBeforeApproval ? "map-position" : "display", // 承認前の場合は編集可能
          kind: "text",
          subText: data
            ? undefined
            : "ポイントを付与する場所をピンで指定し、座標を取得してください", // 作成時のみ表示
          displayFn: (value) => {
            return value.latitude && value.longitude
              ? `${value.latitude} , ${value.longitude}`
              : null;
          },
        },
        description: {
          label: "備考（内部用確認メモ）",
          required: false,
          type: isBeforeApproval ? "textarea" : "display", // 承認前の場合は編集可能
          placeholder: placeholders.pointEventDescription,
        },
      },
    }),
    [pointCategories, data, storeOptions, isBeforeApproval],
  );

  // フォームの形式に合わせて整形したデータ
  const convertedData = useMemo(() => {
    if (!data) return undefined;

    const merchantStoreIds = data.merchantStoreIds?.reduce<
      Record<string, boolean>
    >((acc, item) => {
      acc[item] = true;
      return acc;
    }, {});

    return {
      ...data,
      merchantStoreIds,
    };
  }, [data]);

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
            merchantId,
            merchantStoreIds: [],
            pointCategoryId: pointCategories[0].id,
            pointCondition: PointEventPointConditionEnum.ONCE_PER_DAY,
          }}
        />
      ) : data ? (
        <DataDisplay
          action={
            isBeforeApproval
              ? updatePointEventBeforeApprovalAction
              : updatePointEventAfterApprovalAction
          }
          model={
            isBeforeApproval
              ? UpdatePointEventBeforeApprovalModel
              : UpdatePointEventAfterApprovalModel
          }
          objectDef={objectDef}
          defaultValues={convertedData}
          updateKeys={{
            id: data.id,
            merchantId,
          }}
          readOnly={readOnly}
        />
      ) : null}
    </div>
  );
}
