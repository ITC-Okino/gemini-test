import { Tag } from "@/core/components/ui/tag";
import type { SelectOption } from "@/core/types/fields";
import { PaymentStatusEnum } from "@/db/schema/payment.enum";

export const paymentStatusOptions: SelectOption[] = [
  {
    id: PaymentStatusEnum.PROCESSING,
    name: "処理中",
    node: <Tag variant="outline">処理中</Tag>,
  },
  {
    id: PaymentStatusEnum.SUCCESS,
    name: "処理済み（成功）",
    node: <Tag variant="default">処理済み（成功）</Tag>,
  },
  {
    id: PaymentStatusEnum.FAILED,
    name: "処理済み（失敗）",
    node: <Tag variant="destructive">処理済み（失敗）</Tag>,
  },
  {
    id: PaymentStatusEnum.NO_RESPONSE,
    name: "レスポンスなし",
    node: <Tag variant="secondary">レスポンスなし</Tag>,
  },
];
