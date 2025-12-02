"use client";

import DataDisplay from "@/core/components/data-form/data-display";
import DataForm from "@/core/components/data-form/data-form";
import { Tag } from "@/core/components/ui/tag";
import { telDisplayFn } from "@/core/lib/display-fn";
import { placeholders } from "@/core/lib/utils/placeholders";
import { subtexts } from "@/core/lib/utils/subtexts";
import type { FormMode, ObjectDef } from "@/core/types/fields";
import { ActiveStatusEnum } from "@/db/schema";
import { useMemo } from "react";
import { createMerchantAction } from "../_service/create-merchant-action";
import type { GetMerchantType } from "../_service/get-merchant";
import { CreateMerchantModel, UpdateMerchantModel } from "../_service/models";
import { updateMerchantAction } from "../_service/update-merchant-action";

type Props = {
  mode: FormMode;
  readOnly?: boolean;
  data?: GetMerchantType;
  nextMerchantCustomId?: string;
};

/**
 * [概要]
 * 加盟店登録、更新フォーム
 */
export default function MerchantForm({
  mode,
  readOnly,
  data,
  nextMerchantCustomId,
}: Props) {
  const objectDef: ObjectDef = useMemo(
    () => ({
      title: "加盟店設定",
      fields: {
        // 加盟店ID
        customId: {
          label: "加盟店ID",
          type: data ? "display" : "text", // 更新時は表示のみ
          required: true,
          placeholder: placeholders.customId,
        },
        // 加盟店名
        name: {
          label: "加盟店名",
          type: "text",
          required: true,
          placeholder: placeholders.companyName,
        },
        // 代表者名
        representative: {
          label: "代表者氏名",
          type: "text",
          required: true,
          placeholder: placeholders.name,
        },
        // 代表者名（カナ）
        representativeKana: {
          label: "代表者氏名（ふりがな）",
          type: "text",
          required: true,
          placeholder: placeholders.nameKana,
        },
        // 電話番号
        tel: {
          label: "電話番号",
          type: "text",
          required: true,
          placeholder: placeholders.tel,
          subText: subtexts.phoneNumber,
          displayFn: telDisplayFn,
          converter(value) {
            return value.replaceAll("-", "");
          },
        },
        // 住所
        address: {
          type: "user-account-address",
          label: "住所",
          required: false,
          hideClearButton: true,
        },
        // 銀行口座
        bankAccount: {
          type: "bank-account",
          label: "振込先口座情報",
          required: false,
          hideClearButton: true,
        },
        // 利用できる店舗端末ID
        terminalIds: {
          type: "textarea",
          label: "利用できる店舗端末ID",
          placeholder: placeholders.terminalIds,
          subText: subtexts.terminalIds,
        },
      },
    }),
    [data],
  );

  return (
    <>
      {mode === "create" ? (
        <DataForm
          baseUrl="./"
          action={createMerchantAction}
          model={CreateMerchantModel}
          objectDef={objectDef}
          // selectは未選択の場合にバリデーションメッセージが表示されないため初期値を設定
          defaultValues={{
            customId: nextMerchantCustomId,
            address: {
              prefecture: undefined,
            },
            bankAccount: {
              bankCode: undefined,
              branchCode: undefined,
              accountType: undefined,
            },
          }}
        />
      ) : data ? (
        <div>
          {data.status === ActiveStatusEnum.INACTIVE && (
            <Tag variant="secondary" className="mb-4">
              無効な店舗
            </Tag>
          )}
          <DataDisplay
            action={updateMerchantAction}
            defaultValues={data}
            model={UpdateMerchantModel}
            readOnly={readOnly}
            objectDef={objectDef}
            updateKeys={{ id: data.id }}
          />
        </div>
      ) : null}
    </>
  );
}
