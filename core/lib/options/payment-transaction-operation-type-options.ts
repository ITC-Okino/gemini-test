import type { SelectOption } from "@/core/types/fields";
import { PaymentTransactionOperationTypeEnum } from "@/db/schema/payment.enum";

export const paymentTransactionOperationTypeOptions: SelectOption[] = [
  { id: PaymentTransactionOperationTypeEnum.BALANCE, name: "残高" },
  {
    id: PaymentTransactionOperationTypeEnum.ACTIVATE,
    name: "アクティベーション",
  },
  { id: PaymentTransactionOperationTypeEnum.CHARGE, name: "チャージ" },
  {
    id: PaymentTransactionOperationTypeEnum.CHARGE_CANCEL,
    name: "チャージ取消",
  },
  { id: PaymentTransactionOperationTypeEnum.USE, name: "利用" },
  { id: PaymentTransactionOperationTypeEnum.USE_CANCEL, name: "利用取消" },
  { id: PaymentTransactionOperationTypeEnum.RETURN, name: "返品" },
  {
    id: PaymentTransactionOperationTypeEnum.MERCHANT_BALANCE,
    name: "加盟店残高",
  },
  {
    id: PaymentTransactionOperationTypeEnum.MERCHANT_CHARGE,
    name: "加盟店チャージ",
  },
  {
    id: PaymentTransactionOperationTypeEnum.MERCHANT_CHARGE_CANCEL,
    name: "加盟店チャージ取消",
  },
  { id: PaymentTransactionOperationTypeEnum.MERCHANT_USE, name: "加盟店利用" },
  {
    id: PaymentTransactionOperationTypeEnum.MERCHANT_USE_CANCEL,
    name: "加盟店利用取消",
  },
];
