"use client";

import DataDisplay from "@/core/components/data-form/data-display";
import { dateTimeDisplayJpWithSecondFn } from "@/core/lib/display-fn";
import type { FormMode, ObjectDef } from "@/core/types/fields";
import { object } from "valibot";
import type { GetPointRewardUsageHistoryReturnType } from "../_service/get-payment-history";

type Props = {
  mode: FormMode;
  data?: GetPointRewardUsageHistoryReturnType;
};

/**
 * [概要]
 * ポイント交換商品利用履歴の詳細表示フォーム
 */
export default function PointRewardUsageHistoryForm(props: Props) {
  const objectDef: ObjectDef = {
    title: "利用履歴詳細",
    fields: {
      // 利用日時
      tranAt: {
        label: "利用日時",
        type: "text",
        displayFn: (value: Date) => dateTimeDisplayJpWithSecondFn(value),
      },
      // 利用店舗
      merchantStoreName: {
        label: "利用店舗",
        type: "text",
      },
      // ポイント交換商品名
      name: {
        label: "ポイント交換商品名",
        type: "text",
      },
      // 申し込み番号
      paymentOrderId: {
        label: "申し込み番号",
        type: "text",
      },
      // 交換ポイント
      requiredPoint: {
        label: "交換ポイント",
        type: "text",
      },
    },
  };

  return (
    <DataDisplay
      action={null}
      defaultValues={props.data}
      // 更新しないので空のモデルを渡す
      model={object({})}
      objectDef={objectDef}
      readOnly={true}
    />
  );
}
