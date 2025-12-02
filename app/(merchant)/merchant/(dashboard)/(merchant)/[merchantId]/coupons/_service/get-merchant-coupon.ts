import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db, merchantCoupons, merchantStores } from "@/db";
import { and, eq } from "drizzle-orm";

/**
 * 指定されたクーポンの詳細情報を取得する
 */
export async function getMerchantCoupon({
  merchantId,
  merchantCouponId,
}: {
  merchantId: string;
  merchantCouponId: string;
}) {
  // ユーザー認証・権限チェック
  const user = await checkCurrentUser();
  checkUserAccess("merchant", {
    role: "ADMIN",
    user,
    merchantId,
  });

  // クーポン情報の取得
  const [coupon] = await db
    .select({
      id: merchantCoupons.id,
      name: merchantCoupons.name,
      type: merchantCoupons.type,
      discountAmount: merchantCoupons.discountAmount,
      description: merchantCoupons.description,
      expiresAt: merchantCoupons.expiresAt,
      terms: merchantCoupons.terms,
      notes: merchantCoupons.notes,
      status: merchantCoupons.status,
      merchantStoreId: merchantCoupons.merchantStoreId,
      merchantStoreName: merchantStores.name,
    })
    .from(merchantCoupons)
    .leftJoin(
      merchantStores,
      eq(merchantCoupons.merchantStoreId, merchantStores.id),
    )
    .where(
      and(
        eq(merchantCoupons.id, merchantCouponId),
        eq(merchantCoupons.merchantId, merchantId),
      ),
    );

  return coupon;
}

/**
 * クーポン詳細取得関数の戻り値の型
 */
export type GetMerchantCouponType = Awaited<
  ReturnType<typeof getMerchantCoupon>
>;
