import type { SelectOption } from "@/core/types/fields";
import { ProviderMemberRoleEnum } from "@/db/schema/provider.enum";

export const providerMemberRoleOptions: SelectOption[] = [
  {
    id: ProviderMemberRoleEnum.ADMIN,
    name: "管理者",
  },
  {
    id: ProviderMemberRoleEnum.MEMBER,
    name: "担当",
  },
];
