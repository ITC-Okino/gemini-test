import type { SelectOption } from "@/core/types/fields";
import {
  PaymentMethodTypeEnum,
  type PaymentTransactionType,
  type PaymentType,
  PaymentTypeEnum,
} from "@/db/enum";

// 決済方法の種別のラベル
export const paymentTypeLabels: SelectOption[] = [
  {
    id: "USE",
    name: "支払い",
  },
  {
    id: "CHARGE",
    name: "チャージ",
  },
  {
    id: "POINT_EVENT",
    name: "ポイント",
  },
  {
    id: "POINT_REWARD",
    name: "ポイント",
  },
  {
    id: "POINT_INCENTIVE",
    name: "ポイント",
  },
  {
    id: "CHARGE_CANCEL",
    name: "チャージ取消",
  },
  {
    id: "USE_CANCEL",
    name: "返金",
  },
  {
    id: "RETURN",
    name: "返金",
  },
];

// 決済方法の種別のオプション
export const paymentTypeOptions: SelectOption[] = [
  {
    id: PaymentTypeEnum.ACTIVATE,
    name: "アクティベート",
  },
  {
    id: PaymentTypeEnum.USE,
    name: "利用",
  },
  {
    id: PaymentTypeEnum.USE_CANCEL,
    name: "利用取り消し",
  },
  {
    id: PaymentTypeEnum.CHARGE,
    name: "チャージ",
  },
  {
    id: PaymentTypeEnum.CHARGE_CANCEL,
    name: "チャージ取り消し",
  },
  {
    id: PaymentTypeEnum.RETURN,
    name: "返金",
  },
  {
    id: PaymentTypeEnum.POINT_EVENT,
    name: "ポイントイベント",
  },
  {
    id: PaymentTypeEnum.POINT_REWARD,
    name: "ポイント交換",
  },
];

// 支払い注文種別のオプション
export const paymentMethodTypeOptions: SelectOption[] = [
  {
    id: PaymentMethodTypeEnum.MPM,
    name: "MPM",
  },
  {
    id: PaymentMethodTypeEnum.CPM,
    name: "CPM",
  },
];

/**
 * 決済完了時のラベルを取得する。
 *
 * [注意]
 * POINT_INCENTIVEはPaymentTypeには存在しないが、ポイント獲得の場合表示する。
 */
export const paymentResultTypeLabels = [
  {
    id: "USE",
    name: "支払い完了",
  },
  {
    id: "USE_CANCEL",
    name: "返金",
  },
  {
    id: "CHARGE",
    name: "チャージ完了",
  },
  {
    id: "CHARGE_CANCEL",
    name: "チャージ取消",
  },
  {
    id: "RETURN",
    name: "返金",
  },
  {
    id: "POINT_INCENTIVE",
    name: "ポイント獲得",
  },
  {
    id: "POINT_INCENTIVE_CANCEL",
    name: "ポイント獲得取消",
  },
  {
    id: "POINT_EVENT",
    name: "ポイント獲得",
  },
  {
    id: "POINT_REWARD",
    name: "ポイント利用",
  },
] satisfies {
  id: PaymentType | "POINT_INCENTIVE" | "POINT_INCENTIVE_CANCEL";
  name: string;
}[];

/**
 * 決済の支払い方法のラベルを取得する。
 */
export const paymentTransactionMethodTypeLabels = [
  {
    id: "VALUE",
    name: "残高",
  },
  {
    id: "POINT",
    name: "ポイント",
  },
] satisfies { id: PaymentTransactionType; name: string }[];

/**
 * 店舗 決済方法の種別のラベル
 */
export const storePaymentResultTypeLabels = [
  {
    id: "USE",
    name: "売上",
  },
  {
    id: "RETURN",
    name: "返金",
  },
  {
    id: "CHARGE",
    name: "チャージ",
  },
  {
    id: "CHARGE_CANCEL",
    name: "チャージ取消",
  },
  {
    id: "MERCHANT_COUPON_USE",
    name: "提示型クーポン",
  },
];
