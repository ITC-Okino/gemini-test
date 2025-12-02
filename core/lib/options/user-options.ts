import type { SelectOption } from "@/core/types/fields";
import { PointUsagePreferenceEnum } from "@/db/schema/user.enum";

// ポイント使用優先度のオプション
export const pointUsagePreferenceOptions: SelectOption[] = [
  {
    id: PointUsagePreferenceEnum.USE,
    name: "支払いに使う",
  },
  {
    id: PointUsagePreferenceEnum.SAVE,
    name: "貯める",
  },
];
