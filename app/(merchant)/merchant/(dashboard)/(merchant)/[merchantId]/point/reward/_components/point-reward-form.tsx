"use client";

import { SelectCombobox } from "@/app/(provider)/provider/(dashboard)/point/reward/_components/select-combobox";
import DataDisplay from "@/core/components/data-form/data-display";
import DataForm from "@/core/components/data-form/data-form";
import { useToast } from "@/core/components/ui/use-toast";
import { numberDisplayFn } from "@/core/lib/display-fn";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import { getOptionName } from "@/core/lib/options/get-option-name";
import { pointRewardCategoryOptions } from "@/core/lib/options/point-options";
import { placeholders } from "@/core/lib/utils/placeholders";
import type { FormMode, ObjectDef } from "@/core/types/fields";
import { PointRewardCategoryEnum } from "@/db/schema/point.enum";
import { atom } from "nanostores";
import { useMemo } from "react";
import { createPointRewardAction } from "../_service/create-point-reward-action";
import type { GetPointRewardType } from "../_service/get-point-reward";
import {
  CreatePointRewardModel,
  UpdatePointRewardModel,
} from "../_service/models";
import { updatePointRewardAction } from "../_service/update-point-reward-action";

type Props = {
  merchantId: string;
  mode: FormMode;
  data?: GetPointRewardType;
  readOnly?: boolean;
  merchantStoreOptions: { id: string; name: string }[];
};

/**
 * [概要]
 * ポイント交換商品の登録・更新フォーム
 */
export default function PointRewardForm({
  merchantId,
  mode,
  data,
  readOnly,
  merchantStoreOptions,
}: Props) {
  const { toast } = useToast();

  // カテゴリのstore
  const categoryStore = atom<string>("");

  const filteredOptions = pointRewardCategoryOptions.filter(
    (option) =>
      option.id === PointRewardCategoryEnum.COUPON ||
      option.id === PointRewardCategoryEnum.EXPERIENCE,
  );

  // フォームの定義
  const objectDef: ObjectDef = useMemo(
    () => ({
      title: "ポイント交換商品",
      fields: {
        createdByMerchantId: {
          type: "hidden",
        },
        name: {
          label: "商品名",
          required: true,
          type: "text",
          placeholder: placeholders.pointRewardName,
          readOnly,
        },
        image: {
          label: "画像",
          required: true,
          type: "image",
          uploadPath: "/point-rewards",
          readOnly,
          onEdit: async (url: string) => {
            if (!data?.id || !data.createdByMerchantId) return;
            const result = await updatePointRewardAction({
              data: {
                id: data.id,
                image: url,
                createdByMerchantId: data.createdByMerchantId,
              },
            });

            if (!result.ok) {
              toast({
                title: "画像の更新に失敗しました。",
                description: errorMessages.SERVER_RESPONSE_ERROR,
              });
            }
          },
          onDelete: () => {},
        },
        category: {
          label: "商品種別",
          required: true,
          type: "radio",
          options: filteredOptions,
          valueType: "string",
          store: categoryStore,
          displayFn: (value) => {
            return getOptionName({
              options: filteredOptions,
              id: value,
            });
          },
          readOnly,
        },
        merchantStore: {
          label: "利用できる店舗",
          type: "combobox",
          combobox: ({ name, value, onChangeValue }) => {
            return (
              <SelectCombobox
                name={name}
                options={merchantStoreOptions}
                value={value}
                defaultName="すべて"
                onChangeValue={(changed) => {
                  onChangeValue(changed);
                }}
                emptyText="利用できる店舗が見つかりません"
              />
            );
          },
          valueType: "array",
          placeholder: placeholders.select,
          displayFn(value) {
            const store = merchantStoreOptions.find(
              (option) => option.id === value?.id,
            );
            return store ? store.name : "すべて";
          },
        },
        requiredPoint: {
          label: "交換ポイント数",
          required: true,
          type: "number",
          placeholder: placeholders.pointRewardRequiredPoint,
          displayFn: numberDisplayFn,
          readOnly,
        },
        limitCount: {
          label: "上限数",
          required: false,
          type: "number",
          placeholder: placeholders.pointRewardLimitCount,
          displayFn: numberDisplayFn,
          readOnly,
        },
        rewardEndAt: {
          label: "交換終了日",
          required: true,
          type: "date",
          readOnly,
        },
        validUntil: {
          label: "利用期限",
          required: false,
          type: "date",
          readOnly,
        },
        description: {
          label: "詳細",
          required: true,
          type: "textarea",
          placeholder: placeholders.pointRewardDescription,
          readOnly,
        },
        notice: {
          label: "注意事項",
          required: false,
          type: "textarea",
          placeholder: placeholders.pointRewardNotice,
          readOnly,
        },
      },
    }),
    [
      readOnly,
      categoryStore,
      merchantStoreOptions,
      filteredOptions,
      data?.id,
      data?.createdByMerchantId,
      toast,
    ],
  );

  return (
    <div>
      {mode === "create" ? (
        <DataForm
          baseUrl="./"
          action={createPointRewardAction}
          model={CreatePointRewardModel}
          objectDef={objectDef}
          defaultValues={{
            category: pointRewardCategoryOptions[0].id,
            image: undefined,
            rewardEndAt: undefined,
            createdByMerchantId: merchantId,
          }}
        />
      ) : data ? (
        <DataDisplay
          model={UpdatePointRewardModel}
          action={updatePointRewardAction}
          objectDef={objectDef}
          defaultValues={{
            ...data,
            merchantStore: {
              id: data.merchantStoreId,
            },
          }}
          updateKeys={{
            id: data.id,
            createdByMerchantId: merchantId,
          }}
          readOnly={readOnly}
        />
      ) : null}
    </div>
  );
}
