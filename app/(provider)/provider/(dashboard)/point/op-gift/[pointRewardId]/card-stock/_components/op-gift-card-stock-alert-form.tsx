"use client";

import type { ObjectDef } from "@/core/types/fields";

import DataDisplay from "@/core/components/data-form/data-display";
import { placeholders } from "@/core/lib/utils/placeholders";
import { subtexts } from "@/core/lib/utils/subtexts";
import type { GetOPGiftCardStockInfoType } from "../_service/get/get-op-gift-card-stock-info";
import { SetOPGiftCardStockAlertModel } from "../_service/update/models";
import { setOPGiftCardStockAlertAction } from "../_service/update/set-card-stock-alert-action";

type Props = {
  pointRewardId: string;
  data: GetOPGiftCardStockInfoType;
};

/**
 * [概要]
 * OPギフトコードのアラート設定を表示、更新するフォーム
 */
export default function OPGiftCardStockAlertForm(props: Props) {
  // フォームに定義
  const objectDef: ObjectDef = {
    title: "OPギフトコードアラート設定",
    fields: {
      // pointRewardIdは非表示
      pointRewardId: {
        label: "",
        type: "hidden",
      },
      // OPギフトコードアラート設定閾値
      alertThreshold: {
        label: "通知設定",
        type: "number",
        min: 0,
        placeholder: placeholders.cardStockAlert,
        required: true,
        subText: subtexts.opGiftCardStockAlert,
        displayFn(value) {
          return `${value.toLocaleString()}件以下で通知`;
        },
      },
    },
  };

  return (
    <DataDisplay
      action={setOPGiftCardStockAlertAction}
      defaultValues={{
        pointRewardId: props.pointRewardId,
        alertThreshold: props.data.alert,
      }}
      updateKeys={{
        pointRewardId: props.pointRewardId,
      }}
      model={SetOPGiftCardStockAlertModel}
      objectDef={objectDef}
    />
  );
}
