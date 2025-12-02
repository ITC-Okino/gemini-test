import { Tag } from "@/core/components/ui/tag";
import type { SelectOption } from "@/core/types/fields";
import {
  PointEventPointConditionEnum,
  PointRewardCategoryEnum,
} from "@/db/schema/point.enum";

export const pointRewardCategoryOptions: SelectOption[] = [
  {
    id: PointRewardCategoryEnum.PRODUCT,
    name: "商品",
    node: <Tag variant="default">商品</Tag>,
  },
  {
    id: PointRewardCategoryEnum.COUPON,
    name: "クーポン",
    node: <Tag variant="default">クーポン</Tag>,
  },
  {
    id: PointRewardCategoryEnum.EXPERIENCE,
    name: "体験",
    node: <Tag variant="default">体験</Tag>,
  },
  {
    id: PointRewardCategoryEnum.DONATION,
    name: "寄付",
    node: <Tag variant="default">寄付</Tag>,
  },
];

export const pointEventPointConditionOptions: SelectOption[] = [
  {
    id: PointEventPointConditionEnum.ONCE_PER_DAY,
    name: "1日1回",
  },
  {
    id: PointEventPointConditionEnum.ONCE_PER_PERIOD,
    name: "期間中で1回のみ",
  },
];
