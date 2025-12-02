import { Tag } from "@/core/components/ui/tag";
import type { SelectOption } from "@/core/types/fields";
import {
  CouponStatusEnum,
  MerchantCouponTypeEnum,
} from "@/db/schema/coupon.enum";

/**
 * クーポン種別のオプション
 */
export const merchantCouponTypeOptions: SelectOption[] = [
  {
    id: MerchantCouponTypeEnum.PAYMENT_LINKED,
    name: "決済連動型クーポン",
    node: <Tag variant="default">決済連動型クーポン</Tag>,
  },
  {
    id: MerchantCouponTypeEnum.DISPLAY,
    name: "提示型クーポン",
    node: <Tag variant="default">提示型クーポン</Tag>,
  },
];

/**
 * クーポンステータスのオプション
 */
export const couponStatusOptions: SelectOption[] = [
  {
    id: CouponStatusEnum.ACTIVE,
    name: "公開中",
    node: <Tag variant="default">公開中</Tag>,
  },
  {
    id: CouponStatusEnum.INACTIVE,
    name: "非公開",
    node: <Tag variant="secondary">非公開</Tag>,
  },
];
