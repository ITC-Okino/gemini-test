import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import {
  db,
  merchantCoupons,
  merchantStores,
  payments,
  pointEventToMerchantStore,
  pointRewards,
} from "@/db";
import { and, eq, isNotNull, or } from "drizzle-orm";

/**
 * 店舗の関連データが存在するかチェックする
 *
 * [詳細]
 * - 支払い情報
 * - クーポン情報
 * の存在チェックを行う
 *
 * [注意]
 * - where句の条件は、以下のファイルでのwhere句と相関関係があります。
 * - 片方を変更する場合は、もう片方への影響も確認してください。
 * @see {@link app/(merchant)/merchant/(dashboard)/(merchant)/[merchantId]/stores/_service/delete-merchant-store-action.ts}
 */
export async function checkMerchantStoreRelatedData({
  merchantId,
  storeId,
}: {
  merchantId: string;
  storeId: string;
}): Promise<{ hasRelatedData: boolean }> {
  // ユーザーの認証チェック
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（加盟店の管理者以上の権限のみ）
  checkUserAccess("merchant", {
    role: "ADMIN",
    user,
    merchantId,
  });

  // 関連データの存在チェック
  const result = await db
    .select({
      id: merchantStores.id,
    })
    .from(merchantStores)
    .leftJoin(payments, eq(payments.merchantStoreId, merchantStores.id))
    .leftJoin(
      merchantCoupons,
      eq(merchantCoupons.merchantStoreId, merchantStores.id),
    )
    .leftJoin(pointRewards, eq(pointRewards.merchantStoreId, merchantStores.id))
    .leftJoin(
      pointEventToMerchantStore,
      eq(pointEventToMerchantStore.merchantStoreId, merchantStores.id),
    )
    .where(
      and(
        eq(merchantStores.id, storeId),
        or(
          // 支払い情報が存在する
          isNotNull(payments.merchantStoreId),
          // クーポン情報が存在する
          isNotNull(merchantCoupons.merchantStoreId),
          // ポイント交換商品が存在する
          isNotNull(pointRewards.merchantStoreId),
          // ポイントイベントが存在する
          isNotNull(pointEventToMerchantStore.merchantStoreId),
        ),
      ),
    )
    .limit(1)
    .get();

  return {
    hasRelatedData: !!result,
  };
}

export type CheckMerchantStoreRelatedDataType = Awaited<
  ReturnType<typeof checkMerchantStoreRelatedData>
>;
