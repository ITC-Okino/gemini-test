"use client";

import DataDisplay from "@/core/components/data-form/data-display";
import { dateTimeDisplayJpWithSecondFn } from "@/core/lib/display-fn";
import type { FormMode, ObjectDef } from "@/core/types/fields";
import type { GetPaymentHistoryReturnType } from "../../../_service/payment/history/get-payment-history";

import { object } from "valibot";
import PaymentBreakdown from "./payment-breakdown";

type Props = {
  mode: FormMode;
  data: GetPaymentHistoryReturnType;
};

/**
 * [概要]
 * 取引履歴の詳細表示フォーム
 */
export default function PaymentHistoryForm({ data }: Props) {
  const objectDef: ObjectDef = {
    title: "取引履歴詳細",
    fields: {
      // 取引日時
      tranAt: {
        label: "取引日時",
        type: "text",
        displayFn: (value: Date) => dateTimeDisplayJpWithSecondFn(value),
      },
      // 取引番号
      paymentOrderId: {
        label: "取引番号",
        type: "text",
      },
      // 加盟店ID
      merchantCustomId: {
        label: "加盟店ID",
        type: "text",
      },
      // 加盟店名
      merchantName: {
        label: "加盟店名",
        type: "text",
      },
      // 店舗名
      merchantStoreName: {
        label: "店舗名",
        type: "text",
      },
      // 取引種別
      type: {
        label: "取引種別",
        type: "text",
        displayFn: (value: string) => {
          const typeMap: Record<string, string> = {
            USE: "売上",
            RETURN: "返金",
            USE_CANCEL: "返金",
            CHARGE: "チャージ",
            CHARGE_CANCEL: "チャージ取消",
            MERCHANT_COUPON_USE: "提示型クーポン",
          };
          return typeMap[value] ?? value;
        },
      },
      // 金額明細
      price: {
        label: "金額明細",
        type: "display",
        displayFn: (value) => (
          <PaymentBreakdown
            value={value}
            couponDiscount={
              data.merchantCouponUsages?.discountAmount ?? undefined
            }
            type={data.type}
          />
        ),
      },
      // 適用したクーポン（クーポンが適用されていない場合は表示しない）
      ...(data.merchantCoupon
        ? {
            coupon: {
              label: "適用したクーポン",
              type: "text",
              displayFn: () => data.merchantCoupon?.name ?? "-",
            },
          }
        : {}),
      // ユーザーID
      userAccountId: {
        label: "ユーザーID",
        type: "text",
      },
    },
  };

  return (
    <DataDisplay
      action={null}
      defaultValues={data}
      // 更新しないので空のモデルを渡す
      model={object({})}
      objectDef={objectDef}
      readOnly={true}
    />
    //@TODO
    // 返金・キャンセル部分の実装
  );
}
