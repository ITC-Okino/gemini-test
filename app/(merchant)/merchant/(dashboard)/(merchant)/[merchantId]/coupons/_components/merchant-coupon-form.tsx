"use client";

import DataDisplay from "@/core/components/data-form/data-display";
import DataForm from "@/core/components/data-form/data-form";
import { yenDisplayFn } from "@/core/lib/display-fn";
import { getOptionName } from "@/core/lib/options/get-option-name";
import { placeholders } from "@/core/lib/utils/placeholders";
import type { FormMode, ObjectDef } from "@/core/types/fields";
import { MerchantCouponTypeEnum } from "@/db/schema/coupon.enum";
import { useMemo } from "react";
import { createMerchantCouponAction } from "../_service/create-merchant-coupon-action";
import type { GetMerchantCouponType } from "../_service/get-merchant-coupon";
import {
  CreateMerchantCouponModel,
  UpdateMerchantCouponModel,
} from "../_service/models";
import { updateMerchantCouponAction } from "../_service/update-merchant-coupon-action";

type Props = {
  mode: FormMode;
  data?: GetMerchantCouponType;
  merchantId: string;
  merchantStoreOptions: { id: string; name: string }[];
  readOnly?: boolean;
};

export default function MerchantCouponForm({
  mode,
  data,
  merchantId,
  merchantStoreOptions,
  readOnly = false,
}: Props) {
  const objectDef: ObjectDef = useMemo(
    () => ({
      title: "クーポン情報",
      // フォームのフィールド定義
      fields: {
        // merchantId
        merchantId: {
          label: "メンバーID",
          required: true,
          type: "hidden",
          value: merchantId,
        },
        // クーポン名
        name: {
          label: "クーポン名",
          required: true,
          type: "text",
          placeholder: placeholders.couponName,
        },
        // クーポン種別
        type: {
          label: "クーポン種別",
          required: true,
          type: "hidden",
          value: MerchantCouponTypeEnum.DISPLAY,
        },
        // 割引額
        discountAmount: {
          label: "割引金額",
          required: true,
          type: "number",
          placeholder: placeholders.discountAmount,
          displayFn: yenDisplayFn,
          min: 0,
          max: 1000000,
        },
        // 説明文
        description: {
          label: "説明文",
          required: true,
          type: "textarea",
          placeholder: placeholders.description,
        },
        // 有効期限
        expiresAt: {
          label: "期限",
          required: true,
          type: "date",
        },
        // 利用条件
        terms: {
          label: "利用条件",
          type: "textarea",
          placeholder: placeholders.couponTerms,
        },
        // 注意事項
        notes: {
          label: "注意事項",
          type: "textarea",
          placeholder: placeholders.couponNotes,
        },
        // 対象店舗
        merchantStoreId: {
          label: "対象店舗",
          required: true,
          type: "radio",
          options: merchantStoreOptions,
          valueType: "string",
          displayFn(value) {
            return getOptionName({
              options: merchantStoreOptions,
              id: value as string,
            });
          },
        },
      },
    }),
    [merchantStoreOptions, merchantId],
  );

  return (
    <div>
      {mode === "create" ? (
        <DataForm
          baseUrl={"./"}
          action={createMerchantCouponAction}
          model={CreateMerchantCouponModel}
          objectDef={objectDef}
          defaultValues={{
            merchantId,
            type: MerchantCouponTypeEnum.DISPLAY,
            merchantStoreId:
              merchantStoreOptions.length > 0
                ? merchantStoreOptions[0].id
                : undefined,
            expiresAt: undefined,
          }}
        />
      ) : data ? (
        <DataDisplay
          action={updateMerchantCouponAction}
          model={UpdateMerchantCouponModel}
          objectDef={objectDef}
          defaultValues={data}
          updateKeys={{ id: data.id }}
          readOnly={readOnly}
        />
      ) : null}
    </div>
  );
}
