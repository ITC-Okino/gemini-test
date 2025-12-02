import type { SelectOption } from "@/core/types/fields";
import { PaymentTypeEnum } from "@/db/schema/payment.enum";

// 取引種別（取引履歴一覧表示項目）
export const paymentHistoryTypeOptions: SelectOption[] = [
  { id: PaymentTypeEnum.USE, name: "売上" },
  { id: PaymentTypeEnum.RETURN, name: "返金" },
  { id: PaymentTypeEnum.CHARGE, name: "チャージ" },
  { id: PaymentTypeEnum.CHARGE_CANCEL, name: "チャージ取消" },
  { id: PaymentTypeEnum.MERCHANT_COUPON_USE, name: "提示型クーポン" },
];

// 利用者の基本value取引種別（利用者別取引履歴一覧表示項目）
export const userPaymentHistoryTypeOptions: SelectOption[] = [
  { id: PaymentTypeEnum.USE, name: "支払い" },
  { id: PaymentTypeEnum.RETURN, name: "返金" },
  { id: PaymentTypeEnum.CHARGE, name: "チャージ" },
  { id: PaymentTypeEnum.CHARGE_CANCEL, name: "チャージ取消" },
];

// 利用者のポイント取引区分（利用者別取引履歴一覧表示項目）
export const userPaymentHistoryPointCategoryOptions: SelectOption[] = [
  { id: PaymentTypeEnum.POINT_EVENT, name: "獲得" },
  { id: PaymentTypeEnum.USE, name: "利用" },
  { id: PaymentTypeEnum.POINT_REWARD, name: "交換" },
];
