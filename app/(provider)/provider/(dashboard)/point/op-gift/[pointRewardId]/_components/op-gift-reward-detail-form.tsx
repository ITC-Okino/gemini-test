"use client";

import { opGiftConfig } from "@/app/_config/op-gift/config";
import DataDisplay from "@/core/components/data-form/data-display";
import { useToast } from "@/core/components/ui/use-toast";
import { numberDisplayFn } from "@/core/lib/display-fn";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import type { ObjectDef } from "@/core/types/fields";
import { useMemo } from "react";
import { UpdateOPGiftRewardModel } from "../../new/_service/create-op-gift-reward-models";
import type { GetOPGiftRewardType } from "../_service/get-op-gift-reward";
import { updateOPGiftRewardAction } from "../_service/update-op-gift-reward-action";

type Props = {
  reward: GetOPGiftRewardType;
  readOnly?: boolean;
};

/**
 * [概要]
 * OPギフト商品詳細・編集フォーム
 */
export default function OPGiftRewardDetailForm({ reward, readOnly }: Props) {
  const { toast } = useToast();

  // フォームの定義
  const objectDef: ObjectDef = useMemo(
    () => ({
      title: "小田急ポイント交換商品",
      fields: {
        name: {
          label: "商品名",
          required: true,
          type: "text",
          placeholder: "小田急ポイント100ポイント分のOPギフト",
          readOnly,
        },
        image: {
          label: "ロゴ画像",
          required: false,
          type: "image",
          uploadPath: "/op-gift",
          readOnly,
          subText: `未設定の場合はデフォルト画像（${opGiftConfig.defaultImage}）が使用されます。`,
          onEdit: async (url: string) => {
            // 画像編集時の処理
            if (!reward?.id) return;
            const result = await updateOPGiftRewardAction({
              data: {
                id: reward.id,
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
          onDelete: async () => {
            // 画像削除時の処理（デフォルト画像に戻す）
            if (!reward?.id) return;
            const result = await updateOPGiftRewardAction({
              data: {
                id: reward.id,
                image: opGiftConfig.defaultImage,
              },
            });
            if (!result.ok) {
              toast({
                title: "画像の削除に失敗しました。",
                description: errorMessages.SERVER_RESPONSE_ERROR,
              });
            }
          },
        },
        requiredPoint: {
          label: "交換ポイント数",
          required: true,
          type: "number",
          placeholder: "100",
          displayFn: numberDisplayFn,
          readOnly,
        },
        rewardEndAt: {
          label: "交換終了日",
          required: true,
          type: "date",
          readOnly,
        },
        issuer: {
          label: "商品発行元",
          type: "display",
          displayFn: () => opGiftConfig.issuer,
        },
        expirationLabel: {
          label: "利用期限",
          type: "display",
          displayFn: () => opGiftConfig.expirationLabel,
        },
        description: {
          label: "詳細",
          type: "display",
          displayFn: () => (
            <p className="whitespace-pre-wrap text-sm">
              {`${opGiftConfig.description.intro}\n\n${opGiftConfig.description.emailNotice}\n\n${opGiftConfig.description.usage}`}
            </p>
          ),
        },
        notice: {
          label: "注意事項",
          type: "display",
          displayFn: () => (
            <p className="whitespace-pre-wrap text-sm">{opGiftConfig.notice}</p>
          ),
        },
      },
    }),
    [readOnly, reward, toast],
  );

  return (
    <DataDisplay
      action={updateOPGiftRewardAction}
      model={UpdateOPGiftRewardModel}
      objectDef={objectDef}
      defaultValues={reward}
      updateKeys={{
        id: reward.id,
      }}
    />
  );
}
