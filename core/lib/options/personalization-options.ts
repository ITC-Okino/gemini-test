import type { SelectOption } from "@/core/types/fields";
import { YesNoUnsetEnum } from "@/db/schema/contents.enum";
import { ChildGenderEnum } from "@/db/schema/user.enum";

// 結婚しているかどうかのオプション
export const marriedOptions: SelectOption[] = [
  { id: YesNoUnsetEnum.YES, name: "結婚している" },
  { id: YesNoUnsetEnum.NO, name: "結婚していない" },
];

// 子供がいるかどうかのオプション
export const hasChildrenOptions: SelectOption[] = [
  { id: YesNoUnsetEnum.YES, name: "いる" },
  { id: YesNoUnsetEnum.NO, name: "いない" },
];

// 子供の性別のオプション
export const childGenderOptions: SelectOption[] = [
  {
    id: ChildGenderEnum.UNSPECIFIED,
    name: "設定しない",
  },
  {
    id: ChildGenderEnum.MAN,
    name: "男性",
  },
  {
    id: ChildGenderEnum.WOMAN,
    name: "女性",
  },
];
