import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import type { SelectOption } from "@/core/types/fields";
import { type ActiveStatus, ActiveStatusEnum, db, merchants } from "@/db";
import { eq } from "drizzle-orm";

type GetMerchantOptionsType = {
  filter?: {
    status?: ActiveStatus;
  };
};

/**
 * フィルター用加盟店の一覧を取得する
 */
export default async function getMerchantOptions({
  filter = {
    status: ActiveStatusEnum.ACTIVE,
  },
}: GetMerchantOptionsType = {}): Promise<SelectOption[]> {
  // ユーザーの認証チェック
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（自治体管理者以上）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  const results = await db
    .select({
      id: merchants.id,
      name: merchants.name,
    })
    .from(merchants)
    .where(filter.status ? eq(merchants.status, filter.status) : undefined);

  return results;
}
