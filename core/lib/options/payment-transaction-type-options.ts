import type { SelectOption } from "@/core/types/fields";
import { PaymentTransactionTypeEnum } from "@/db/schema/payment.enum";

export const paymentTransactionTypeOptions: SelectOption[] = [
  { id: PaymentTransactionTypeEnum.VALUE, name: "基本バリュー" },
  { id: PaymentTransactionTypeEnum.POINT, name: "ポイント" },
  {
    id: PaymentTransactionTypeEnum.VALUE_CANCEL,
    name: "基本バリューのキャンセル",
  },
  { id: PaymentTransactionTypeEnum.POINT_CANCEL, name: "ポイントのキャンセル" },
];
