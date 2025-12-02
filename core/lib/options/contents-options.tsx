import { Tag } from "@/core/components/ui/tag";
import type { SelectOption } from "@/core/types/fields";
import {
  ContentsStatusEnum,
  DisplayTargetEnum,
  SearchConditionEnum,
  YesNoUnsetEnum,
} from "@/db/schema/contents.enum";
import { subtexts } from "../utils/subtexts";

/** お知らせコンテンツのステータスオプション */
export const contentsInformationStatusOptions: SelectOption[] = [
  {
    id: ContentsStatusEnum.ACTIVE,
    name: "公開中",
    node: <Tag variant="default">公開中</Tag>,
  },
  {
    id: ContentsStatusEnum.INACTIVE,
    name: "非公開",
    node: <Tag variant="secondary">非公開</Tag>,
  },
];

/** 表示対象のオプション */
export const contentsDisplayTargetOptions: SelectOption[] = [
  {
    id: DisplayTargetEnum.ALL,
    name: "全体表示",
    node: <Tag variant="secondary">全体表示</Tag>,
    subText: subtexts.displayAll,
  },
  {
    id: DisplayTargetEnum.CONDITIONAL,
    name: "条件を指定",
    node: <Tag variant="secondary">条件を指定</Tag>,
    subText: subtexts.displayPriority,
  },
];

/** 優先表示期間の選択オプション */
export const contentsPriorityPeriodOptions: SelectOption[] = [
  {
    id: "1",
    name: "1日",
  },
  {
    id: "3",
    name: "3日",
  },
  {
    id: "7",
    name: "7日",
  },
  {
    id: "10",
    name: "10日",
  },
  {
    id: "30",
    name: "30日",
  },
  {
    id: "60",
    name: "60日",
  },
  {
    id: "120",
    name: "120日",
  },
];

export const searchConditionOptions: SelectOption[] = [
  { id: SearchConditionEnum.AND, name: "条件すべてに一致する利用者に表示" },
  { id: SearchConditionEnum.OR, name: "1つでも条件に一致する利用者に表示" },
];

// 結婚しているかどうかのオプション
export const marriedOptions: SelectOption[] = [
  { id: YesNoUnsetEnum.UNSET, name: "指定なし" },
  { id: YesNoUnsetEnum.YES, name: "している" },
  { id: YesNoUnsetEnum.NO, name: "していない" },
];

// 子供がいるかどうかのオプション
export const hasChildrenOptions: SelectOption[] = [
  { id: YesNoUnsetEnum.UNSET, name: "指定なし" },
  { id: YesNoUnsetEnum.YES, name: "いる" },
  { id: YesNoUnsetEnum.NO, name: "いない" },
];
