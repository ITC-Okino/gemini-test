import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import type { SelectOption } from "@/core/types/fields";
import { ActiveStatusEnum, db, merchantStores, merchants } from "@/db";
import { and, eq } from "drizzle-orm";

/**
 * フィルター用加盟店の店舗一覧を取得する
 */
export async function getMerchantStoreOptions(
  merchantId: string,
): Promise<SelectOption[]> {
  // ユーザーの認証チェック
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（加盟店管理者とその上位権限のみ）
  checkUserAccess("merchant", {
    role: "ADMIN",
    user,
    merchantId,
  });

  return db
    .select({
      id: merchantStores.id,
      name: merchantStores.name,
    })
    .from(merchantStores)
    .innerJoin(merchants, eq(merchantStores.merchantId, merchants.id))
    .where(
      and(
        eq(merchantStores.merchantId, merchantId),
        // 有効なstoreのみを取得
        eq(merchantStores.status, ActiveStatusEnum.ACTIVE),
        // 有効なmerchantのみを取得
        eq(merchants.status, ActiveStatusEnum.ACTIVE),
      ),
    );
}
