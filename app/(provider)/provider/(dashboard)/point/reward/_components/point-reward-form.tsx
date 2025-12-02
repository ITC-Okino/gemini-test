"use client";

import DataDisplay from "@/core/components/data-form/data-display";
import DataForm from "@/core/components/data-form/data-form";
import { useToast } from "@/core/components/ui/use-toast";
import { numberDisplayFn } from "@/core/lib/display-fn";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import { getOptionName } from "@/core/lib/options/get-option-name";
import { pointRewardCategoryOptions } from "@/core/lib/options/point-options";
import { placeholders } from "@/core/lib/utils/placeholders";
import type { FormMode, ObjectDef } from "@/core/types/fields";
import { atom } from "nanostores";
import { useCallback, useEffect, useMemo, useState } from "react";
import { createPointRewardAction } from "../_service/create-point-reward-action";
import { getMerchantStoresAction } from "../_service/get-merchant-stores-action";
import type { GetPointRewardType } from "../_service/get-point-reward";
import {
  CreatePointRewardModel,
  UpdatePointRewardModel,
} from "../_service/models";
import { updatePointRewardAction } from "../_service/update-point-reward-action";
import { getPointRewardIssuer } from "../utils/get-point-reward-issuer";
import { SelectCombobox } from "./select-combobox";

type Props = {
  mode: FormMode;
  data?: GetPointRewardType;
  readOnly?: boolean;
  merchantOptions: { id: string; name: string }[];
  providerDivisionOptions?: { id: string; name: string }[];
};

/**
 * [概要]
 * ポイント交換商品の登録・更新フォーム
 */
export default function PointRewardForm({
  mode,
  data,
  readOnly,
  merchantOptions,
  providerDivisionOptions = [],
}: Props) {
  const { toast } = useToast();

  // 対象加盟店のstore一覧
  const [merchantStoresOptions, setMerchantStoresOptions] = useState<
    { id: string; name: string }[]
  >([]);

  // カテゴリがクーポンまたは体験の場合、対象加盟店の表示を切り替える
  const [isMerchantVisible, setIsMerchantVisible] = useState(
    data?.category === "COUPON" || data?.category === "EXPERIENCE",
  );

  // カテゴリのstore
  const categoryStore = atom<string>("");

  // dataを整形
  const formattedData = useMemo(() => {
    return {
      ...data,
      merchant: {
        merchant: data?.merchant,
        merchantStore: data?.merchantStore,
      },
    };
  }, [data]);

  // 加盟店IDから店舗一覧を取得する関数
  const fetchMerchantStores = useCallback(
    async (merchantId: string) => {
      try {
        const result = await getMerchantStoresAction({ merchantId });
        if (!result.ok) {
          throw new Error(
            result.cause?.description ?? "想定外のエラーが発生しました",
          );
        }
        setMerchantStoresOptions(result.data ?? []);
      } catch {
        toast({
          variant: "destructive",
          title: "エラー",
          description: "店舗一覧の取得に失敗しました",
        });
      }
    },
    [toast],
  );

  useEffect(() => {
    // カテゴリが変更されたら、対象加盟店の表示を切り替える
    const unsubscribe = categoryStore.listen((value) => {
      if (value === "COUPON" || value === "EXPERIENCE") {
        setIsMerchantVisible(true);
      } else {
        setIsMerchantVisible(false);
      }
    });

    // クリーンアップ関数
    return () => {
      unsubscribe();
    };
  }, [categoryStore]);

  // フォームの定義
  const objectDef: ObjectDef = useMemo(
    () => ({
      title: "ポイント交換商品",
      fields: {
        name: {
          label: "商品名",
          required: true,
          type: "text",
          placeholder: placeholders.pointRewardName,
          readOnly,
        },
        providerDivision: {
          label: mode === "create" ? "部門" : "商品発行元",
          type: !data?.createdByMerchantId ? "combobox" : "hidden", // 加盟店作成の場合は非表示
          combobox: ({ name, value, defaultName, onChangeValue }) => {
            return (
              <SelectCombobox
                name={name}
                options={providerDivisionOptions}
                value={value}
                defaultName={defaultName}
                onChangeValue={(changed) => {
                  onChangeValue(changed);
                  fetchMerchantStores(changed);
                }}
                emptyText="部門が見つかりません"
              />
            );
          },
          valueType: "string",
          placeholder: placeholders.select,
          subText: "部門管理で設定した部門から選択できます。",
          readOnly: mode !== "create",
          displayFn(value) {
            return getPointRewardIssuer({
              isCreatedMerchant: !!data?.createdByMerchantId,
              merchantName: data?.merchant?.name,
              providerDivisionName: value?.name,
            });
          },
        },
        image: {
          label: "画像",
          required: true,
          type: "image",
          uploadPath: "/point-rewards",
          readOnly,
          onEdit: async (url: string) => {
            // 画像編集時の処理
            if (!data?.id) return;
            const result = await updatePointRewardAction({
              data: {
                id: data.id,
                image: url,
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
          options: pointRewardCategoryOptions,
          valueType: "string",
          store: categoryStore,
          displayFn: (value) => {
            return getOptionName({
              options: pointRewardCategoryOptions,
              id: value,
            });
          },
          readOnly: mode !== "create", // 編集時は表示のみ
        },
        ...(isMerchantVisible
          ? {
              merchant: {
                label: "対象加盟店",
                type: mode === "create" ? "group" : "display",
                displayFn(value) {
                  if (mode !== "create") {
                    const merchantName = value.merchant.name;
                    const merchantStoreName = value.merchantStore?.name;
                    return `${merchantName}（${merchantStoreName ? merchantStoreName : "すべての店舗"}）`;
                  }
                },
                fields: {
                  merchant: {
                    label: "加盟店",
                    required: true,
                    type: mode === "create" ? "combobox" : "display",
                    combobox: ({ name, value, defaultName, onChangeValue }) => {
                      return (
                        <SelectCombobox
                          name={name}
                          options={merchantOptions}
                          value={value}
                          defaultName={defaultName}
                          onChangeValue={(changed) => {
                            onChangeValue(changed);
                            fetchMerchantStores(changed);
                          }}
                          emptyText="利用できる加盟店が見つかりません"
                        />
                      );
                    },
                    valueType: "string",
                    placeholder: placeholders.select,
                    subText:
                      "種別がクーポン・体験の場合、対象になる加盟店の設定が必要です。設定後は変更できませんのでご注意ください。",
                    readOnly: mode !== "create",
                    displayFn(value) {
                      if (data) {
                        return value.name;
                      }
                      return getOptionName({
                        options: merchantOptions,
                        id: value.id,
                      });
                    },
                  },
                  merchantStore: {
                    label: "利用できる店舗",
                    type: mode === "create" ? "combobox" : "display",
                    combobox: ({ name, value, onChangeValue }) => {
                      return (
                        <SelectCombobox
                          name={name}
                          options={merchantStoresOptions}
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
                    readOnly: mode !== "create",
                    displayFn(value) {
                      const store = merchantStoresOptions.find(
                        (option) => option.id === value?.id,
                      );
                      return store ? store.name : "すべての店舗";
                    },
                  },
                },
              },
            }
          : undefined),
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
      data,
      toast,
      readOnly,
      merchantOptions,
      mode,
      isMerchantVisible,
      categoryStore,
      fetchMerchantStores,
      merchantStoresOptions,
      providerDivisionOptions,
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
          }}
        />
      ) : data ? (
        <DataDisplay
          action={updatePointRewardAction}
          model={UpdatePointRewardModel}
          objectDef={objectDef}
          defaultValues={formattedData}
          updateKeys={{
            id: data.id,
          }}
        />
      ) : null}
    </div>
  );
}
