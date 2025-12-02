import type { SelectOption } from "@/core/types/fields";
import { GenderEnum } from "@/db/schema/user.enum";

export const genderOptions: SelectOption[] = [
  {
    id: GenderEnum.UNSPECIFIED,
    name: "設定しない",
  },
  {
    id: GenderEnum.MAN,
    name: "男性",
  },
  {
    id: GenderEnum.WOMAN,
    name: "女性",
  },
  {
    id: GenderEnum.OTHER,
    name: "その他",
  },
];
