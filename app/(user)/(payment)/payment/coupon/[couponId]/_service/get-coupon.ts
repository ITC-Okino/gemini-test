import { checkUserWithAccount } from "@/app/(user)/_service/provider/check-user-with-account.ts";
import { DateTime } from "@/core/lib/date";
import {
  ActiveStatusEnum,
  db,
  merchantCouponUsages,
  merchantCoupons,
  merchantStores,
  merchants,
} from "@/db";
import { CouponStatusEnum } from "@/db/schema/coupon.enum";
import { and, eq, gte } from "drizzle-orm";

/**
 * クーポンを取得する
 */
export async function getCoupon(couponId: string) {
  // 自治体のユーザーとしてログイン済かどうかを確認
  await checkUserWithAccount();

  const coupon = await db
    .select({
      id: merchantCoupons.id,
      name: merchantCoupons.name,
      description: merchantCoupons.description,
      discountAmount: merchantCoupons.discountAmount,
      expiresAt: merchantCoupons.expiresAt,
      terms: merchantCoupons.terms,
      notes: merchantCoupons.notes,
      merchantStoreId: merchantCoupons.merchantStoreId,
      store: {
        name: merchantStores.name,
        genre: merchantStores.genre,
      },
      usage: {
        id: merchantCouponUsages.id,
        status: merchantCouponUsages.status,
      },
    })
    .from(merchantCoupons)
    .innerJoin(
      merchantStores,
      eq(merchantStores.id, merchantCoupons.merchantStoreId),
    )
    .leftJoin(merchants, eq(merchants.id, merchantStores.merchantId))
    .leftJoin(
      merchantCouponUsages,
      eq(merchantCouponUsages.merchantCouponId, merchantCoupons.id),
    )
    .where(
      and(
        eq(merchantCoupons.id, couponId),
        eq(merchantCoupons.status, CouponStatusEnum.ACTIVE), // ステータス有効
        gte(merchantCoupons.expiresAt, DateTime.now().toJSDate()), // 有効期限内
        eq(merchantStores.status, ActiveStatusEnum.ACTIVE), // 店舗が有効
        eq(merchantStores.published, true), // 店舗が公開中
        eq(merchants.status, ActiveStatusEnum.ACTIVE), // 店舗の所属する加盟店が有効
      ),
    )
    .get();

  return coupon ?? null;
}

export type GetCouponReturnType = Awaited<ReturnType<typeof getCoupon>>;
