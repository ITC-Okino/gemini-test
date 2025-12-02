"use client";

import type { ObjectDef } from "@/core/types/fields";

import DataDisplay from "@/core/components/data-form/data-display";
import { placeholders } from "@/core/lib/utils/placeholders";
import { subtexts } from "@/core/lib/utils/subtexts";
import type { GetProviderCardStockInfoType } from "../_service/get/get-provider-card-stock-info";
import { SetProviderCardStockAlertModel } from "../_service/update/models";
import { setProviderCardStockAlertAction } from "../_service/update/set-card-stock-alert-action";

type Props = {
  data: GetProviderCardStockInfoType;
};

/**
 * [概要]
 * 導入企業のカードのアラート設定を表示、更新するフォーム
 */
export default function ProviderCardStockAlertForm(props: Props) {
  // フォームに定義
  const objectDef: ObjectDef = {
    title: "カードアラート設定",
    fields: {
      providerId: {
        type: "hidden",
      },
      digitalGiftId: {
        type: "hidden",
      },
      // カードアラート設定閾値
      cardStock: {
        label: "通知設定",
        type: "number",
        min: 0,
        placeholder: placeholders.cardStockAlert,
        required: true,
        subText: subtexts.cardStockAlert,
        displayFn(value) {
          return `${value.toLocaleString()}枚以下で通知`;
        },
      },
    },
  };

  return (
    <DataDisplay
      action={setProviderCardStockAlertAction}
      defaultValues={{
        cardStock: props.data.alert,
      }}
      model={SetProviderCardStockAlertModel}
      objectDef={objectDef}
    />
  );
}
