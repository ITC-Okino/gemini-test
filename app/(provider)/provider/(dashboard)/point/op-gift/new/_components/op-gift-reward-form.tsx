"use client";

import { opGiftConfig } from "@/app/_config/op-gift/config";
import DataForm from "@/core/components/data-form/data-form";
import { numberDisplayFn } from "@/core/lib/display-fn";
import type { ObjectDef } from "@/core/types/fields";
import { useMemo } from "react";
import { createOPGiftRewardAction } from "../_service/create-op-gift-reward-action";
import { CreateOPGiftRewardModel } from "../_service/create-op-gift-reward-models";

/**
 * [概要]
 * OPギフト商品の新規作成フォーム
 */
export function OPGiftRewardForm() {
  // フォームの定義
  const objectDef: ObjectDef = useMemo(
    () => ({
      title: "小田急ポイント新規登録",
      fields: {
        name: {
          label: "商品名",
          required: true,
          type: "text",
          placeholder: "例）〇〇クーポン100円分",
        },
        image: {
          label: "ロゴ画像",
          required: false,
          type: "image",
          uploadPath: "/op-gift",
          subText: "未設定の場合はデフォルト画像が使用されます。",
          onEdit: () => {},
          onDelete: () => {},
        },
        requiredPoint: {
          label: "交換ポイント数",
          required: true,
          type: "number",
          placeholder: "例）100",
          displayFn: numberDisplayFn,
        },
        rewardEndAt: {
          label: "交換終了日",
          required: true,
          type: "date",
        },
      },
    }),
    [],
  );

  return (
    <DataForm
      baseUrl="/provider/point/op-gift"
      action={createOPGiftRewardAction}
      model={CreateOPGiftRewardModel}
      objectDef={objectDef}
      defaultValues={{
        image: opGiftConfig.defaultImage,
        rewardEndAt: undefined,
      }}
    />
  );
}
